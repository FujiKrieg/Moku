use std::path::{Component, Path, PathBuf};
use std::process::Stdio;
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager, State};
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::{Child, Command};
use tokio::sync::Mutex;

pub struct Backend {
    child: Mutex<Option<Child>>,
    // Held across a whole start or restart so two callers can't both spawn a server.
    lifecycle: Mutex<()>,
    #[cfg(windows)]
    job: std::sync::OnceLock<Option<job::Job>>,
    url: Mutex<Option<String>>,
    data_dir: Mutex<Option<PathBuf>>,
    log_tail: Mutex<Vec<String>>,
}

impl Backend {
    pub fn new() -> Self {
        Backend {
            child: Mutex::new(None),
            lifecycle: Mutex::new(()),
            #[cfg(windows)]
            job: std::sync::OnceLock::new(),
            url: Mutex::new(None),
            data_dir: Mutex::new(None),
            log_tail: Mutex::new(Vec::new()),
        }
    }
}

#[derive(serde::Serialize, Clone)]
#[serde(tag = "kind", rename_all = "camelCase")]
enum BackendEvent {
    Starting,
    Ready { url: String, version: String },
    Failed { message: String, log: String },
    Crashed { code: Option<i32>, log: String },
}

// First-run Windows startup may apply the full SQLite schema on a slow HDD; do not kill the server after a short cold-boot delay.
// The backend waits up to 180 seconds for the initial library cover warmup.
// Keep a full minute for HTTP readiness and the launcher hand-off.
const READY_TIMEOUT_SECS: u64 = 240;
const STDIN_EXIT_GRACE: Duration = Duration::from_secs(5);
#[cfg(unix)]
const SIGTERM_GRACE: Duration = Duration::from_secs(10);
const DEFAULT_PORT: &str = "6007";
const LOG_CAP: usize = 4000;
const TSUNAGU_EXE: &str = if cfg!(windows) {
    "tsunagu.exe"
} else {
    "tsunagu"
};

async fn push_log(app: &AppHandle, line: String) {
    let st = app.state::<Backend>();
    {
        let mut t = st.log_tail.lock().await;
        t.push(line.clone());
        let n = t.len();
        if n > LOG_CAP {
            t.drain(0..n - LOG_CAP);
        }
    }
    let _ = app.emit("backend-log", line);
}

fn resource_root(app: &AppHandle) -> PathBuf {
    let res = app
        .path()
        .resource_dir()
        .unwrap_or_else(|_| PathBuf::from("."));
    if res.join(TSUNAGU_EXE).exists() {
        return res;
    }
    let dev = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("resources");
    if dev.join(TSUNAGU_EXE).exists() {
        return dev;
    }
    res
}

fn tsunagu_bin(app: &AppHandle) -> Option<PathBuf> {
    // Test builds must use the backend compiled and bundled by their own
    // installer, never a process-wide TSUNAGU_BIN override.
    if option_env!("MOKU_TEST_BUILD").is_none() {
        if let Some(p) = std::env::var_os("TSUNAGU_BIN").map(PathBuf::from) {
            if p.exists() {
                return Some(p);
            }
        }
    }
    let p = resource_root(app).join(TSUNAGU_EXE);
    p.exists().then_some(p)
}

fn normalized_path_for_comparison(path: &Path) -> Result<String, String> {
    if !path.is_absolute() {
        return Err(format!("test data directory must be absolute: {}", path.display()));
    }

    // Reject traversal before touching the filesystem. Then resolve the
    // deepest existing ancestor so symlinks/junctions in an existing profile
    // parent cannot disguise a path that aliases the normal Moku data folder.
    let mut cleaned = PathBuf::new();
    for component in path.components() {
        match component {
            Component::CurDir => {}
            Component::ParentDir => {
                return Err(format!(
                    "test data directory must not contain parent traversal: {}",
                    path.display()
                ));
            }
            other => cleaned.push(other.as_os_str()),
        }
    }

    let mut prefix = cleaned;
    let mut unresolved = Vec::new();
    loop {
        match std::fs::symlink_metadata(&prefix) {
            Ok(_) => break,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => {
                let name = prefix.file_name().ok_or_else(|| {
                    format!(
                        "could not resolve an existing parent for test data directory: {}",
                        path.display()
                    )
                })?;
                unresolved.push(name.to_os_string());
                if !prefix.pop() {
                    return Err(format!(
                        "could not resolve an existing parent for test data directory: {}",
                        path.display()
                    ));
                }
            }
            Err(error) => {
                return Err(format!(
                    "could not inspect test data directory {}: {error}",
                    path.display()
                ));
            }
        }
    }

    let mut resolved = std::fs::canonicalize(&prefix).map_err(|error| {
        format!(
            "could not resolve test data directory {}: {error}",
            path.display()
        )
    })?;
    for component in unresolved.iter().rev() {
        resolved.push(component);
    }

    let mut value = resolved.to_string_lossy().replace('\\', "/");
    while value.len() > 1 && value.ends_with('/') {
        value.pop();
    }
    if cfg!(windows) {
        value = value.to_lowercase();
    }
    Ok(value)
}

fn test_paths_overlap(left: &Path, right: &Path) -> Result<bool, String> {
    let left = normalized_path_for_comparison(left)?;
    let right = normalized_path_for_comparison(right)?;
    let contains = |root: &str, candidate: &str| {
        candidate == root
            || candidate.strip_prefix(root).is_some_and(|suffix| {
                root.ends_with('/') || suffix.starts_with('/')
            })
    };
    Ok(contains(&left, &right) || contains(&right, &left))
}

fn resolve_tsunagu_data_dir(
    test_build: bool,
    normal_override_dir: Option<PathBuf>,
    test_override_dir: Option<PathBuf>,
    app_config_dir: Option<PathBuf>,
    platform_default_dir: Option<PathBuf>,
    is_linux: bool,
) -> Result<PathBuf, String> {
    let directory_name = if is_linux { "tsunagu" } else { "Tsunagu" };

    if !test_build {
        if let Some(path) = normal_override_dir {
            return Ok(path);
        }

        let base = platform_default_dir
            .or(app_config_dir)
            .unwrap_or_else(|| PathBuf::from("."));
        return Ok(base.join(directory_name));
    }

    // Moku Test never consumes the normal app's TSUNAGU_DATA_DIR override.
    // Its optional profile override has a dedicated variable and is checked
    // against both normal Moku data locations before it is accepted.
    let normal_base = platform_default_dir.ok_or_else(|| {
        "could not verify that the Moku Test data directory is separate from normal Moku data"
            .to_string()
    })?;
    let mut protected_dirs = vec![normal_base.join(directory_name)];
    if let Some(path) = normal_override_dir {
        protected_dirs.push(path);
    }

    let candidate = match test_override_dir {
        Some(path) => path,
        None => {
            let base = app_config_dir.ok_or_else(|| {
                "could not resolve the isolated Moku Test application data directory".to_string()
            })?;
            base.join(directory_name)
        }
    };

    for protected in protected_dirs {
        if test_paths_overlap(&candidate, &protected)? {
            return Err(format!(
                "Moku Test rejected its data directory because it overlaps normal Moku data: {}",
                candidate.display()
            ));
        }
    }

    Ok(candidate)
}

fn tsunagu_data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let test_build = option_env!("MOKU_TEST_BUILD").is_some();
    let normal_override_dir = std::env::var_os("TSUNAGU_DATA_DIR").map(PathBuf::from);
    let test_override_dir = std::env::var_os("MOKU_TEST_TSUNAGU_DATA_DIR").map(PathBuf::from);
    let app_config_dir = app.path().app_config_dir().ok();
    let platform_default_dir = if cfg!(target_os = "linux") {
        dirs::data_dir()
    } else {
        dirs::config_dir()
    };
    let dir = resolve_tsunagu_data_dir(
        test_build,
        normal_override_dir,
        test_override_dir,
        app_config_dir,
        platform_default_dir,
        cfg!(target_os = "linux"),
    )?;
    std::fs::create_dir_all(&dir).map_err(|err| {
        format!(
            "could not create Tsunagu data directory {}: {err}",
            dir.display()
        )
    })?;
    Ok(dir)
}

// Windows has no pdeathsig; KILL_ON_JOB_CLOSE ends the server however Moku exits.
#[cfg(windows)]
mod job {
    use windows::Win32::Foundation::{CloseHandle, HANDLE};
    use windows::Win32::System::JobObjects::{
        AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
        SetInformationJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
        JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
    };

    pub struct Job(HANDLE);
    // Never closed: closing the job handle is what kills the server.
    unsafe impl Send for Job {}
    unsafe impl Sync for Job {}

    impl Job {
        pub fn new() -> windows::core::Result<Self> {
            unsafe {
                let h = CreateJobObjectW(None, None)?;
                let mut info = JOBOBJECT_EXTENDED_LIMIT_INFORMATION::default();
                info.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
                if let Err(e) = SetInformationJobObject(
                    h,
                    JobObjectExtendedLimitInformation,
                    &info as *const _ as *const core::ffi::c_void,
                    std::mem::size_of::<JOBOBJECT_EXTENDED_LIMIT_INFORMATION>() as u32,
                ) {
                    let _ = CloseHandle(h);
                    return Err(e);
                }
                Ok(Job(h))
            }
        }

        pub fn assign(&self, child: &tokio::process::Child) -> windows::core::Result<()> {
            let Some(raw) = child.raw_handle() else {
                return Ok(());
            };
            unsafe { AssignProcessToJobObject(self.0, HANDLE(raw as _)) }
        }
    }
}

/// Where our server should answer, from http_addr in tsunagu.toml, as a loopback URL.
fn expected_url(data: &Path) -> String {
    let addr = std::fs::read_to_string(data.join("tsunagu.toml"))
        .ok()
        .and_then(|toml| {
            toml.lines().find_map(|l| {
                let (k, v) = l.split_once('=')?;
                (k.trim() == "http_addr").then(|| {
                    v.split('#')
                        .next()
                        .unwrap_or("")
                        .trim()
                        .trim_matches('"')
                        .to_string()
                })
            })
        })
        .unwrap_or_default();
    let port = addr
        .rsplit_once(':')
        .map(|(_, p)| p)
        .filter(|p| !p.is_empty() && p.bytes().all(|b| b.is_ascii_digit()))
        .unwrap_or(DEFAULT_PORT);
    format!("http://127.0.0.1:{port}")
}

async fn healthy(client: &tauri_plugin_http::reqwest::Client, url: &str) -> bool {
    client
        .get(format!("{url}/healthz"))
        .timeout(Duration::from_millis(800))
        .send()
        .await
        .map(|r| r.status().is_success())
        .unwrap_or(false)
}

/// Ends processes that run `bin` with `--data-dir data`, returning how many it signalled.
fn kill_leftovers(bin: &Path, data: &Path, force: bool) -> usize {
    use sysinfo::{ProcessRefreshKind, ProcessesToUpdate, System, UpdateKind};
    let Ok(mut sys) = System::new() else {
        return 0;
    };
    sys.refresh_processes_specifics(
        ProcessesToUpdate::All,
        true,
        ProcessRefreshKind::nothing()
            .with_exe(UpdateKind::Always)
            .with_cmd(UpdateKind::Always),
    );
    let canon = |p: &Path| std::fs::canonicalize(p).unwrap_or_else(|_| p.to_path_buf());
    let (bin, data) = (canon(bin), canon(data));
    let mut n = 0;
    for p in sys.processes().values() {
        if p.exe().map(canon).as_deref() != Some(bin.as_path()) {
            continue;
        }
        let on_our_data = p
            .cmd()
            .windows(2)
            .any(|w| w[0] == "--data-dir" && canon(Path::new(&w[1])) == data);
        if !on_our_data {
            continue;
        }
        let signalled = if force {
            p.kill()
        } else {
            p.kill_with(sysinfo::Signal::Term).unwrap_or_else(|| p.kill())
        };
        if signalled {
            n += 1;
        }
    }
    n
}

/// Stops a server a crashed Moku left on our data dir, so two never share one database.
async fn clear_stale_server(app: &AppHandle, bin: &Path, data: &Path) {
    let url = expected_url(data);
    let client = tauri_plugin_http::reqwest::Client::new();
    if !healthy(&client, &url).await {
        return;
    }
    let scan = |force: bool| {
        let (bin, data) = (bin.to_path_buf(), data.to_path_buf());
        tokio::task::spawn_blocking(move || kill_leftovers(&bin, &data, force))
    };
    let n = scan(false).await.unwrap_or(0);
    if n == 0 {
        push_log(
            app,
            format!("moku: another server already answers at {url}; ours will listen elsewhere"),
        )
        .await;
        return;
    }
    push_log(app, format!("moku: stopping {n} leftover server(s) at {url}")).await;
    for _ in 0..25 {
        if !healthy(&client, &url).await {
            return;
        }
        tokio::time::sleep(Duration::from_millis(200)).await;
    }
    let _ = scan(true).await;
    tokio::time::sleep(Duration::from_millis(300)).await;
}

/// Closing stdin asks Tsunagu to exit; an older build gets SIGTERM, then a kill.
async fn shutdown_child(mut child: Child) {
    drop(child.stdin.take());
    if tokio::time::timeout(STDIN_EXIT_GRACE, child.wait())
        .await
        .is_ok()
    {
        return;
    }
    #[cfg(unix)]
    if let Some(pid) = child.id() {
        use nix::sys::signal::{kill, Signal};
        use nix::unistd::Pid;
        let _ = kill(Pid::from_raw(pid as i32), Signal::SIGTERM);
        if tokio::time::timeout(SIGTERM_GRACE, child.wait())
            .await
            .is_ok()
        {
            return;
        }
    }
    let _ = child.kill().await;
}

async fn tail_string(state: &State<'_, Backend>) -> String {
    state.log_tail.lock().await.join("\n")
}

async fn fail_start(
    app: &AppHandle,
    state: &State<'_, Backend>,
    message: String,
) -> Result<(), String> {
    if let Some(mut child) = state.child.lock().await.take() {
        // It never became ready, so there is nothing to shut down cleanly.
        let _ = child.kill().await;
    }
    let log = tail_string(state).await;
    app.emit(
        "backend",
        BackendEvent::Failed {
            message,
            log: log.clone(),
        },
    )
    .ok();
    Err(log)
}

/// Starts the server. Callers hold `lifecycle`, so only one start runs at a time.
async fn start(app: AppHandle) -> Result<(), String> {
    let state = app.state::<Backend>();
    app.emit("backend", BackendEvent::Starting).ok();

    let root = resource_root(&app);
    *state.data_dir.lock().await = None;
    state.log_tail.lock().await.clear();
    let data = match tsunagu_data_dir(&app) {
        Ok(path) => path,
        Err(message) => {
            app.emit(
                "backend",
                BackendEvent::Failed {
                    message: message.clone(),
                    log: String::new(),
                },
            )
            .ok();
            return Err(message);
        }
    };
    *state.data_dir.lock().await = Some(data.clone());

    let Some(bin) = tsunagu_bin(&app) else {
        let msg = "server binary not found (no TSUNAGU_BIN, no bundled sidecar)".to_string();
        app.emit(
            "backend",
            BackendEvent::Failed {
                message: msg.clone(),
                log: String::new(),
            },
        )
        .ok();
        return Err(msg);
    };
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let _ = std::fs::set_permissions(&bin, std::fs::Permissions::from_mode(0o755));
    }

    clear_stale_server(&app, &bin, &data).await;

    // No TSUNAGU_ADDR: it would override the user's http_addr in tsunagu.toml.
    let mut cmd = Command::new(&bin);
    cmd.arg("--data-dir")
        .arg(&data)
        .env("TSUNAGU_EXIT_WITH_STDIN", "1")
        // Keep Tsunagu's managed FlareSolverr HTTP service ready throughout
        // the Moku session; challenge-solving browser work remains request-driven.
        .env("MOKU_AUTO_FLARESOLVERR", "1")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    if root.join("sandbox").is_dir() {
        cmd.env("TSUNAGU_RESOURCE_DIR", &root);
    }
    #[cfg(windows)]
    cmd.creation_flags(0x0800_0000);
    #[cfg(target_os = "linux")]
    unsafe {
        cmd.pre_exec(|| {
            nix::sys::prctl::set_pdeathsig(nix::sys::signal::Signal::SIGTERM)
                .map_err(std::io::Error::from)
        });
    }

    let mut child = match cmd.spawn() {
        Ok(c) => c,
        Err(e) => {
            let msg = format!("could not launch the server ({}): {e}", bin.display());
            app.emit(
                "backend",
                BackendEvent::Failed {
                    message: msg.clone(),
                    log: String::new(),
                },
            )
            .ok();
            return Err(msg);
        }
    };

    #[cfg(windows)]
    {
        let job = state.job.get_or_init(|| match job::Job::new() {
            Ok(j) => Some(j),
            Err(e) => {
                eprintln!("backend: could not create a job object: {e}");
                None
            }
        });
        if let Some(job) = job {
            if let Err(e) = job.assign(&child) {
                push_log(&app, format!("moku: could not tie the server to Moku's lifetime: {e}"))
                    .await;
            }
        }
    }

    if let Some(stderr) = child.stderr.take() {
        let app2 = app.clone();
        tokio::spawn(async move {
            let mut lines = BufReader::new(stderr).lines();
            while let Ok(Some(l)) = lines.next_line().await {
                push_log(&app2, l).await;
            }
        });
    }

    let stdout = child.stdout.take().unwrap();
    let (ready_tx, ready_rx) = tokio::sync::oneshot::channel::<(String, String)>();
    {
        let app2 = app.clone();
        tokio::spawn(async move {
            let mut lines = BufReader::new(stdout).lines();
            let mut ready_tx = Some(ready_tx);
            while let Ok(Some(l)) = lines.next_line().await {
                if let Some(tx) = ready_tx.take() {
                    let mut url = String::new();
                    let mut ver = String::new();
                    if let Some(rest) = l.strip_prefix("TSUNAGU_READY ") {
                        for kv in rest.split_whitespace() {
                            if let Some(v) = kv.strip_prefix("url=") {
                                url = v.to_string();
                            } else if let Some(v) = kv.strip_prefix("version=") {
                                ver = v.to_string();
                            }
                        }
                    }
                    if url.is_empty() {
                        ready_tx = Some(tx);
                    } else {
                        let _ = tx.send((url, ver));
                    }
                }
                push_log(&app2, l).await;
            }
        });
    }

    // Stored right away so quitting while the server starts still stops it.
    *state.child.lock().await = Some(child);

    let ready = tokio::time::timeout(Duration::from_secs(READY_TIMEOUT_SECS), ready_rx).await;

    let (url, version) = match ready {
        Ok(Ok(r)) => r,
        Ok(Err(_)) => {
            return fail_start(&app, &state, "the server exited before it was ready".into()).await
        }
        Err(_) => {
            let msg = format!("the server did not start within {READY_TIMEOUT_SECS}s");
            return fail_start(&app, &state, msg).await;
        }
    };
    if state.child.lock().await.is_none() {
        // Stopped (Moku quitting) while it was starting.
        return Err("the server was stopped while starting".into());
    }
    *state.url.lock().await = Some(url.clone());

    let app3 = app.clone();
    tokio::spawn(async move {
        let st = app3.state::<Backend>();
        loop {
            tokio::time::sleep(Duration::from_millis(500)).await;
            let exited = {
                let mut guard = st.child.lock().await;
                let Some(c) = guard.as_mut() else { return };
                match c.try_wait() {
                    Ok(Some(status)) => {
                        *guard = None;
                        Some(status.code())
                    }
                    Ok(None) => None,
                    Err(_) => return,
                }
            };
            if let Some(code) = exited {
                let log = st.log_tail.lock().await.join("\n");
                app3.emit("backend", BackendEvent::Crashed { code, log })
                    .ok();
                return;
            }
        }
    });

    let client = tauri_plugin_http::reqwest::Client::new();
    for _ in 0..50 {
        if healthy(&client, &url).await {
            break;
        }
        tokio::time::sleep(Duration::from_millis(100)).await;
    }

    app.emit("backend", BackendEvent::Ready { url, version })
        .ok();
    Ok(())
}

pub async fn stop(state: &State<'_, Backend>) {
    let Some(child) = state.child.lock().await.take() else {
        return;
    };
    shutdown_child(child).await;
}

#[tauri::command]
pub async fn backend_url(state: State<'_, Backend>) -> Result<Option<String>, ()> {
    Ok(state.url.lock().await.clone())
}

#[tauri::command]
pub async fn backend_data_dir(state: State<'_, Backend>) -> Result<Option<String>, ()> {
    Ok(state
        .data_dir
        .lock()
        .await
        .clone()
        .map(|p| p.to_string_lossy().into_owned()))
}

#[tauri::command]
pub async fn get_backend_log(state: State<'_, Backend>) -> Result<Vec<String>, ()> {
    Ok(state.log_tail.lock().await.clone())
}

fn sanitize_client_error_report(report: &str) -> String {
    report
        .chars()
        .filter(|character| !character.is_control())
        .take(3_500)
        .collect()
}

#[tauri::command]
pub async fn report_client_error(app: AppHandle, report: String) -> Result<(), String> {
    let report = sanitize_client_error_report(&report);
    if report.trim().is_empty() {
        return Ok(());
    }
    push_log(&app, format!("WEBVIEW_ERROR {report}")).await;
    Ok(())
}

#[tauri::command]
pub async fn start_backend(app: AppHandle, state: State<'_, Backend>) -> Result<(), String> {
    // A second caller waits here for the first start to finish, then finds the server running.
    let _starting = state.lifecycle.lock().await;
    if state.child.lock().await.is_some() {
        return Ok(());
    }
    start(app).await
}

#[tauri::command]
pub async fn restart_backend(app: AppHandle, state: State<'_, Backend>) -> Result<(), String> {
    let _starting = state.lifecycle.lock().await;
    stop(&state).await;
    *state.url.lock().await = None;
    start(app).await
}


#[cfg(test)]
mod data_dir_tests {
    use super::resolve_tsunagu_data_dir;
    use std::path::PathBuf;

    fn temp_root(name: &str) -> PathBuf {
        std::env::temp_dir().join(name)
    }

    #[test]
    fn test_build_uses_a_dedicated_override_and_not_the_normal_override() {
        let normal_base = temp_root("Moku-Normal-AppData");
        let test_profile = temp_root("Moku-Test-Profile-20261221").join("Tsunagu");
        let app_config = temp_root("Moku-Test-AppConfig");

        let resolved = resolve_tsunagu_data_dir(
            true,
            Some(normal_base.join("custom-normal-data")),
            Some(test_profile.clone()),
            Some(app_config),
            Some(normal_base),
            false,
        )
        .expect("separate test profile should be accepted");

        assert_eq!(resolved, test_profile);
    }

    #[test]
    fn test_build_uses_app_config_when_no_test_override_is_set() {
        let app_config = temp_root("Moku-Test-AppConfig");
        let normal_base = temp_root("Moku-Normal-AppData");

        let resolved = resolve_tsunagu_data_dir(
            true,
            Some(normal_base.join("normal-override")),
            None,
            Some(app_config.clone()),
            Some(normal_base),
            false,
        )
        .expect("test build should use its identifier-specific config directory");

        assert_eq!(resolved, app_config.join("Tsunagu"));
    }

    #[test]
    fn test_build_rejects_the_normal_shared_directory_and_overlapping_paths() {
        let normal_base = temp_root("Moku-Shared-AppData");
        let shared_data = normal_base.join("Tsunagu");
        let app_config_dir = temp_root("Moku-Test-AppConfig");

        for unsafe_path in [
            shared_data.clone(),
            shared_data.join("nested"),
            normal_base.clone(),
            shared_data.join("..").join("Tsunagu"),
        ] {
            let error = resolve_tsunagu_data_dir(
                true,
                None,
                Some(unsafe_path),
                Some(app_config_dir.clone()),
                Some(normal_base.clone()),
                false,
            )
            .expect_err("test profile must not overlap normal Moku data");
            assert!(
                error.contains("Moku Test") || error.contains("parent traversal"),
                "unexpected safety error: {error}"
            );
        }
    }

    #[test]
    fn test_build_rejects_a_path_shared_with_the_normal_environment_override() {
        let normal_base = temp_root("Moku-Shared-AppData");
        let profile = normal_base.join("custom-profile");
        let error = resolve_tsunagu_data_dir(
            true,
            Some(profile.clone()),
            Some(profile),
            Some(temp_root("Moku-Test-AppConfig")),
            Some(normal_base),
            false,
        )
        .expect_err("test-specific override must not reuse the normal app override");

        assert!(error.contains("overlaps normal Moku data"));
    }

    #[test]
    fn test_build_rejects_shared_paths_even_when_casing_differs_on_windows() {
        if !cfg!(windows) {
            return;
        }

        let normal_base = temp_root("Moku-Shared-AppData");
        let shared_data = normal_base.join("Tsunagu");
        let alternate_case = PathBuf::from(shared_data.to_string_lossy().to_uppercase());

        let error = resolve_tsunagu_data_dir(
            true,
            None,
            Some(alternate_case),
            Some(temp_root("Moku-Test-AppConfig")),
            Some(normal_base),
            false,
        )
        .expect_err("Windows path comparison must be case-insensitive");
        assert!(error.contains("overlaps normal Moku data"));
    }

    #[test]
    fn test_build_fails_closed_when_normal_root_cannot_be_verified() {
        let error = resolve_tsunagu_data_dir(
            true,
            None,
            Some(temp_root("Moku-Test-Profile")),
            Some(temp_root("Moku-Test-AppConfig")),
            None,
            false,
        )
        .expect_err("Moku Test must verify the normal data root");

        assert!(error.contains("could not verify"));
    }

    #[test]
    fn test_build_fails_closed_when_isolated_config_dir_is_unavailable() {
        let error = resolve_tsunagu_data_dir(
            true,
            None,
            None,
            None,
            Some(std::env::temp_dir()),
            false,
        )
        .expect_err("Moku Test must not fall back to a shared or current directory");

        assert!(error.contains("isolated Moku Test"));
    }

    #[cfg(windows)]
    #[test]
    fn test_build_rejects_a_junction_alias_of_the_normal_data_directory() {
        use super::test_paths_overlap;
        use std::process::Command;

        let root = temp_root(&format!("Moku-Path-Alias-{}", std::process::id()));
        let normal_base = root.join("normal");
        let alias = root.join("test-alias");
        let _ = std::fs::remove_dir_all(&root);
        std::fs::create_dir_all(&normal_base).expect("create normal data root");

        // mklink /J creates a directory junction without requiring the
        // elevated privilege that Windows symbolic links may require.
        let output = Command::new("cmd")
            .args(["/C", "mklink", "/J"])
            .arg(&alias)
            .arg(&normal_base)
            .output()
            .expect("run mklink to create a test junction");
        assert!(
            output.status.success(),
            "could not create test junction: {}{}",
            String::from_utf8_lossy(&output.stdout),
            String::from_utf8_lossy(&output.stderr)
        );

        let candidate = alias.join("Tsunagu");
        let protected = normal_base.join("Tsunagu");
        let overlap = test_paths_overlap(&candidate, &protected)
            .expect("canonical comparison should resolve the junction");
        assert!(overlap, "a junction alias must not bypass profile isolation");

        std::fs::remove_dir(&alias).expect("remove test junction");
        std::fs::remove_dir_all(&root).expect("remove temporary test directories");
    }

    #[test]
    fn normal_build_preserves_explicit_data_dir_override() {
        let resolved = resolve_tsunagu_data_dir(
            false,
            Some(PathBuf::from("user-selected-data")),
            None,
            Some(PathBuf::from("app-config")),
            Some(PathBuf::from("platform-config")),
            false,
        )
        .expect("normal build should accept the configured override");

        assert_eq!(resolved, PathBuf::from("user-selected-data"));
    }

    #[test]
    fn normal_build_preserves_platform_specific_default_directory() {
        let windows_style = resolve_tsunagu_data_dir(
            false,
            None,
            None,
            Some(PathBuf::from("app-config")),
            Some(PathBuf::from("roaming-config")),
            false,
        )
        .expect("normal Windows-style path should resolve");
        let linux_style = resolve_tsunagu_data_dir(
            false,
            None,
            None,
            Some(PathBuf::from("app-config")),
            Some(PathBuf::from("xdg-data")),
            true,
        )
        .expect("normal Linux-style path should resolve");

        assert_eq!(windows_style, PathBuf::from("roaming-config").join("Tsunagu"));
        assert_eq!(linux_style, PathBuf::from("xdg-data").join("tsunagu"));
    }
}


#[cfg(test)]
mod client_error_report_tests {
    use super::sanitize_client_error_report;

    #[test]
    fn client_error_report_is_single_line_and_bounded() {
        let sanitized = sanitize_client_error_report("route=/home\nname=TypeError\r\nmessage=boom");
        assert!(!sanitized.contains('\n'));
        assert!(!sanitized.contains('\r'));
        assert!(sanitized.starts_with("route=/home"));
    }

    #[test]
    fn client_error_report_is_limited_to_3500_characters() {
        let report = "x".repeat(4_000);
        assert_eq!(sanitize_client_error_report(&report).len(), 3_500);
    }
}
