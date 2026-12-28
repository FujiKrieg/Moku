const STORAGE_KEY = 'moku.frontendRenderDiagnostics'
const MAX_ENTRIES = 40
const MAX_ENTRY_CHARS = 4000

function redactDiagnostic(value: string): string {
  return value
    // Preserve local WebView source URLs so the exception's file and line remain useful.
    // Only redact credential-bearing URL components and bearer values.
    .replace(/(https?:\/\/)[^/\s:@]+:[^/\s@]+@/gi, '$1[redacted]@')
    .replace(/([?&](?:token|key|password|secret|auth|signature)=)[^&\s"'<>]*/gi, '$1[redacted]')
    .replace(/\bBearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [redacted]')
    .slice(0, MAX_ENTRY_CHARS)
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return redactDiagnostic(`${error.name}: ${error.message}\n${error.stack ?? ''}`)
  }
  if (typeof error === 'string') return redactDiagnostic(error)
  try {
    return redactDiagnostic(JSON.stringify(error) ?? String(error))
  } catch {
    return redactDiagnostic(String(error))
  }
}

/** A bounded, local-only log so Svelte boundary failures can be copied from Backend Log. */
export function componentBoundaryLogEntries(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string').slice(-MAX_ENTRIES) : []
  } catch {
    return []
  }
}

/**
 * Persist the isolated render failure locally and dispatch it for a live listener.
 * Diagnostic text is bounded and URL/credential-like values are redacted.
 */
export function reportComponentBoundaryError(component: string, error: unknown): void {
  if (typeof window === 'undefined') return
  const entry = `[moku:webview] ${redactDiagnostic(component)} render failed: ${describeError(error)}`
  try {
    const entries = [...componentBoundaryLogEntries(), entry].slice(-MAX_ENTRIES)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // Diagnostics must never cause or compound a render failure.
  }
  window.dispatchEvent(new CustomEvent('moku:component-boundary-error', {
    detail: { component, error, entry },
  }))
}

export function clearComponentBoundaryLogs(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
  }
}
