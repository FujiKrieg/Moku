import { buildClientErrorReport } from "#lib/core/clientErrorDiagnostics.ts";
import { formatDisplayDiagnostics, readPlatformScaleFactor } from "#lib/core/displayDiagnostics.ts";

let lastSignature = "";
let lastReportedAt = 0;

async function collectDisplayContext(): Promise<string> {
  if (typeof window === "undefined") return "";

  const [platformScaleFactor, uiZoom] = await Promise.all([
    readPlatformScaleFactor(),
    import("#lib/state/settings.svelte.ts")
      .then(({ settingsState }) => settingsState.loaded ? settingsState.settings.uiZoom ?? null : null)
      .catch(() => null),
  ]);
  const screen = window.screen;
  const viewport = window.visualViewport;
  const documentElement = window.document.documentElement;

  return formatDisplayDiagnostics({
    platformScaleFactor,
    devicePixelRatio: window.devicePixelRatio,
    uiZoom,
    screenWidthCssPx: screen?.width,
    screenHeightCssPx: screen?.height,
    screenAvailableWidthCssPx: screen?.availWidth,
    screenAvailableHeightCssPx: screen?.availHeight,
    windowInnerWidthCssPx: window.innerWidth,
    windowInnerHeightCssPx: window.innerHeight,
    windowOuterWidthCssPx: window.outerWidth,
    windowOuterHeightCssPx: window.outerHeight,
    documentWidthCssPx: documentElement?.clientWidth,
    documentHeightCssPx: documentElement?.clientHeight,
    visualViewportWidthCssPx: viewport?.width,
    visualViewportHeightCssPx: viewport?.height,
    visualViewportScale: viewport?.scale,
  });
}

function reportClientError(
  source: string,
  error: unknown,
  route: string | null,
  status?: number,
  fallbackMessage?: string,
  context?: string,
) {
  const report = buildClientErrorReport({ source, error, route, status, fallbackMessage, context });
  const signature = report.slice(0, 900);
  const now = Date.now();
  if (signature === lastSignature && now - lastReportedAt < 1_500) return;
  lastSignature = signature;
  lastReportedAt = now;

  void import("@tauri-apps/api/core")
    .then(async ({ invoke, isTauri }) => {
      if (!isTauri()) return;
      const displayContext = await collectDisplayContext().catch(() => "");
      const reportWithDisplay = displayContext
        ? buildClientErrorReport({
            source,
            error,
            route,
            status,
            fallbackMessage,
            context: [context, displayContext].filter(Boolean).join(" "),
          })
        : report;
      await invoke("report_client_error", { report: reportWithDisplay });
    })
    .catch(() => {
      // Diagnostics must never create a second error when the native bridge is unavailable.
    });
}

type ClientHandleErrorInput = {
  error: unknown;
  event: { route: { id: string | null } };
  status: number;
  message: string;
};

export const handleError = ({ error, event, status, message }: ClientHandleErrorInput) => {
  reportClientError("sveltekit", error, event.route.id, status, message);
  return { message };
};

if (typeof window !== "undefined") {
  // Browser runtime exceptions are not HTTP responses; leave status unset.
  window.addEventListener("error", (event: ErrorEvent) => {
    reportClientError(
      "window.error",
      event.error,
      "/" + (window.location.pathname.split("/").filter(Boolean)[0] ?? ""),
      undefined,
      event.message,
      event.filename
        ? `file=${event.filename} line=${event.lineno} column=${event.colno}`
        : undefined,
    );
  });

  window.addEventListener("moku:component-boundary-error", (event: Event) => {
    const detail = (event as CustomEvent<{ component?: unknown; error?: unknown }>).detail;
    if (!detail) return;
    const component = typeof detail.component === "string" ? detail.component : "unknown";
    reportClientError(
      "svelte.boundary",
      detail.error,
      "/" + (window.location.pathname.split("/").filter(Boolean)[0] ?? ""),
      undefined,
      undefined,
      `component=${component}`,
    );
  });

  window.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
    reportClientError(
      "unhandledrejection",
      event.reason,
      "/" + (window.location.pathname.split("/").filter(Boolean)[0] ?? ""),
    );
  });
}
