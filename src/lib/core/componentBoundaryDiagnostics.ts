/**
 * Forward an isolated Svelte render failure to the client diagnostic listener.
 * The listener applies the same URL/token redaction as other WebView errors.
 */
export function reportComponentBoundaryError(component: string, error: unknown): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("moku:component-boundary-error", {
    detail: { component, error },
  }));
}
