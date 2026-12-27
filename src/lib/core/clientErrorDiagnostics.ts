export interface ClientErrorDiagnosticInput {
  source: string;
  route?: string | null;
  status?: number | null;
  error: unknown;
  fallbackMessage?: string;
}

function redactDiagnosticText(value: string, limit: number): string {
  return value
    .replace(/https?:\/\/[^\s"'<>]+/gi, "<url>")
    .replace(/\b(?:access_token|refresh_token|token|authorization|cookie|password)=([^&\s]+)/gi, "<redacted>")
    .replace(/([A-Z]:\\Users\\)[^\\/\s)]+/gi, "$1<user>")
    .replace(/(\/Users\/)[^/\s)]+/g, "$1<user>")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/["']/g, "")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, limit);
}

function routeLabel(route?: string | null): string {
  if (!route) return "unknown";
  // SvelteKit route IDs contain templates such as /media/[id], not the
  // actual title or media identifier present in a browser pathname.
  const safe = route.split(/[?#]/, 1)[0].split("/").slice(0, 4).join("/");
  return redactDiagnosticText(safe || "/", 100) || "unknown";
}

/**
 * Builds one bounded log line for WebView errors. It omits request bodies,
 * page URLs, query parameters and arbitrary non-Error values.
 */
export function buildClientErrorReport(input: ClientErrorDiagnosticInput): string {
  const error = input.error;
  const isError = error instanceof Error;
  const name = isError ? error.name : (error == null ? "UnknownError" : typeof error);
  const message = isError
    ? error.message
    : (input.fallbackMessage ?? "Unhandled non-Error rejection");
  const stack = isError ? error.stack ?? "" : "";
  const status = Number.isInteger(input.status) ? String(input.status) : "-";

  return [
    \`source=\${redactDiagnosticText(input.source, 40) || "unknown"}\`,
    \`route=\${routeLabel(input.route)}\`,
    \`status=\${status}\`,
    \`name=\${redactDiagnosticText(name, 80) || "Error"}\`,
    \`message=\${redactDiagnosticText(message, 500) || "(empty)"}\`,
    \`stack=\${redactDiagnosticText(stack, 2_200) || "(unavailable)"}\`,
  ].join(" ");
}
