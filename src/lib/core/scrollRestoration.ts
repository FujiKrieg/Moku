export interface ScrollRestorationOptions {
  timeoutMs?: number;
  onSettled?: (reason: "restored" | "user-interaction" | "timeout") => void;
}

export function isScrollRestorationReady(target: number, maxScrollTop: number): boolean {
  return Number.isFinite(target) && target >= 0 && maxScrollTop + 1 >= target;
}

export function clampScrollRestorationTarget(target: number, maxScrollTop: number): number {
  const safeTarget = Number.isFinite(target) ? Math.max(0, target) : 0;
  const safeMax = Number.isFinite(maxScrollTop) ? Math.max(0, maxScrollTop) : 0;
  return Math.min(safeTarget, safeMax);
}

/**
 * Restore only when the rendered content can reach the saved position.
 * Observers handle incremental results; user input cancels the pending restore.
 */
export function restoreScrollPositionWhenReady(
  element: HTMLElement,
  target: number,
  options: ScrollRestorationOptions = {},
): () => void {
  if (!Number.isFinite(target) || target <= 0) return () => {};

  const timeoutMs = Math.max(250, options.timeoutMs ?? 10_000);
  let active = true;
  let frame = 0;
  let timer = 0;
  const resizeObserver = typeof ResizeObserver !== "undefined"
    ? new ResizeObserver(scheduleCheck)
    : null;
  const mutationObserver = typeof MutationObserver !== "undefined"
    ? new MutationObserver(() => {
        observeChildren();
        scheduleCheck();
      })
    : null;

  function cleanup() {
    if (!active) return false;
    active = false;
    if (frame) cancelAnimationFrame(frame);
    if (timer) clearTimeout(timer);
    resizeObserver?.disconnect();
    mutationObserver?.disconnect();
    removeInputListeners();
    return true;
  }

  function finish(
    reason: "restored" | "user-interaction" | "timeout",
    apply: boolean,
  ) {
    if (!cleanup()) return;
    if (apply) {
      const maxScrollTop = Math.max(0, element.scrollHeight - element.clientHeight);
      element.scrollTop = clampScrollRestorationTarget(target, maxScrollTop);
    }
    options.onSettled?.(reason);
  }

  function check(force = false) {
    if (!active) return;
    const maxScrollTop = Math.max(0, element.scrollHeight - element.clientHeight);
    if (force || isScrollRestorationReady(target, maxScrollTop)) {
      finish(force ? "timeout" : "restored", true);
    }
  }

  function scheduleCheck() {
    if (!active || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      check();
    });
  }

  function onUserInput(event: Event) {
    if (event.type === "keydown") {
      const key = (event as KeyboardEvent).key;
      if (!["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(key)) return;
      const targetElement = event.target;
      if (
        targetElement instanceof HTMLElement &&
        (targetElement.isContentEditable || targetElement.matches("input, textarea, select, button"))
      ) return;
    }
    finish("user-interaction", false);
  }

  function removeInputListeners() {
    element.removeEventListener("wheel", onUserInput);
    element.removeEventListener("touchstart", onUserInput);
    element.removeEventListener("pointerdown", onUserInput);
    element.removeEventListener("keydown", onUserInput);
  }

  function observeChildren() {
    if (!resizeObserver) return;
    for (const child of Array.from(element.children)) {
      if (child instanceof HTMLElement) resizeObserver.observe(child);
    }
  }

  element.addEventListener("wheel", onUserInput, { passive: true });
  element.addEventListener("touchstart", onUserInput, { passive: true });
  element.addEventListener("pointerdown", onUserInput, { passive: true });
  element.addEventListener("keydown", onUserInput);
  resizeObserver?.observe(element);
  observeChildren();
  mutationObserver?.observe(element, { childList: true });

  timer = window.setTimeout(() => check(true), timeoutMs);
  scheduleCheck();
  // Svelte effects may re-run as progressive content arrives. Disposing an
  // observer must not consume the saved target; the next effect reattaches it.
  return () => { cleanup(); };
}
