import { buildClientErrorReport } from "#lib/core/clientErrorDiagnostics.ts";

let lastSignature = "";
let lastReportedAt = 0;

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
      await invoke("report_client_error", { report });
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
