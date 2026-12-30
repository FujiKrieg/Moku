export const READ_LINE_PCT = 0.50;

/** Slot bounds used to keep the active Long Strip page and its layout anchor in agreement. */
export interface ReadLineSlotBounds {
  top: number;
  bottom: number;
}

/**
 * Finds the slot that the reader currently tracks at the progress line.
 * Uses the same lower-bound + nearest-center rule as page-change detection.
 * Keeping anchor selection identical prevents a reflow of the page under the
 * read line from anchoring the following page and moving the current page.
 */
export function findReadLineSlotIndex(
  slotCount: number,
  readLineY: number,
  boundsAt: (index: number) => ReadLineSlotBounds,
  previousIndex: number | null = null,
): number | null {
  if (!Number.isSafeInteger(slotCount) || slotCount <= 0 || !Number.isFinite(readLineY)) return null;

  let lo = 0;
  let hi = slotCount - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const bounds = boundsAt(mid);
    if (![bounds.top, bounds.bottom].every(Number.isFinite) || bounds.bottom < bounds.top) return null;
    if (bounds.bottom < readLineY) lo = mid + 1;
    else hi = mid;
  }

  const current = boundsAt(lo);
  if (![current.top, current.bottom].every(Number.isFinite) || current.bottom < current.top) return null;
  let candidate = 0;
  if (lo > 0) {
    const previous = boundsAt(lo - 1);
    if (![previous.top, previous.bottom].every(Number.isFinite) || previous.bottom < previous.top) return null;
    const currentDistance = Math.abs((current.top + current.bottom) / 2 - readLineY);
    const previousDistance = Math.abs((previous.top + previous.bottom) / 2 - readLineY);
    candidate = previousDistance < currentDistance ? lo - 1 : lo;
  }

  // Small trackpad/wheel movements can hover around the midpoint between two
  // page centers. Keep the currently tracked page until the line clears a
  // modest margin; this prevents progress from bouncing N -> N-1 -> N.
  if (
    Number.isSafeInteger(previousIndex) &&
    previousIndex !== null &&
    previousIndex >= 0 &&
    previousIndex < slotCount &&
    Math.abs(candidate - previousIndex) === 1
  ) {
    const held = boundsAt(previousIndex);
    const next = boundsAt(candidate);
    if (
      [held.top, held.bottom, next.top, next.bottom].every(Number.isFinite) &&
      held.bottom >= held.top &&
      next.bottom >= next.top
    ) {
      const heldCenter = (held.top + held.bottom) / 2;
      const nextCenter = (next.top + next.bottom) / 2;
      const boundary = (heldCenter + nextCenter) / 2;
      const smallerPage = Math.min(held.bottom - held.top, next.bottom - next.top);
      const margin = Math.min(32, Math.max(8, smallerPage * 0.08));
      if (candidate > previousIndex && readLineY <= boundary + margin) return previousIndex;
      if (candidate < previousIndex && readLineY >= boundary - margin) return previousIndex;
    }
  }

  return candidate;
}

/** Scroll delta that places a fractional point in a page on the reader's progress line. */
export function readLineAlignmentDelta(
  pageTop: number,
  pageHeight: number,
  readLineY: number,
  pageOffset = 0.5,
): number {
  if (![pageTop, pageHeight, readLineY, pageOffset].every(Number.isFinite) || pageHeight <= 0) return 0;
  const offset = Math.min(1, Math.max(0, pageOffset));
  return pageTop + pageHeight * offset - readLineY;
}

/** Keep the chosen page point under the same line used to track the current Long Strip page. */
export function alignElementToReadLine(
  container: HTMLElement,
  element: HTMLElement,
  pageOffset = 0.5,
): void {
  const page = element.getBoundingClientRect();
  const viewport = container.getBoundingClientRect();
  const readLineY = viewport.top + container.clientHeight * READ_LINE_PCT;
  container.scrollTop += readLineAlignmentDelta(page.top, page.height, readLineY, pageOffset);
}

const TAKEOVER = ["wheel", "pointerdown", "touchstart", "keydown"] as const;

// Pages grow as their images load, so a restored position is re-applied until the reader scrolls themselves.
export function holdPosition(container: HTMLElement, apply: () => void, ms = 4_000): () => void {
  const onLoad = () => apply();
  const stop = () => {
    clearTimeout(timer);
    container.removeEventListener("load", onLoad, true);
    for (const type of TAKEOVER) window.removeEventListener(type, stop, true);
  };
  const timer = setTimeout(stop, ms);
  container.addEventListener("load", onLoad, true);
  for (const type of TAKEOVER) window.addEventListener(type, stop, { capture: true, passive: true });
  requestAnimationFrame(apply);
  return stop;
}

/**
 * Coalesces layout changes that happen before the next animation frame around
 * the first captured page. A later image must not replace the anchor while
 * an earlier image's DOM update is still waiting to be restored.
 */
export interface ScrollAnchorSnapshot<T> {
  element: T;
  offset: number;
}

export class ScrollAnchorCoordinator<T> {
  private pending: ScrollAnchorSnapshot<T> | null = null;

  capture(element: T, elementTop: number, readLineY: number): ScrollAnchorSnapshot<T> | null {
    if (this.pending) return this.pending;
    if (![elementTop, readLineY].every(Number.isFinite)) return null;
    this.pending = { element, offset: elementTop - readLineY };
    return this.pending;
  }

  current(): ScrollAnchorSnapshot<T> | null {
    return this.pending;
  }

  take(): ScrollAnchorSnapshot<T> | null {
    const snapshot = this.pending;
    this.pending = null;
    return snapshot;
  }

  clear(): void {
    this.pending = null;
  }
}

/** Scroll correction required to restore one captured element to its read-line offset. */
export function scrollAnchorDelta<T>(
  anchor: ScrollAnchorSnapshot<T>,
  currentElementTop: number,
  readLineY: number,
): number {
  if (![anchor.offset, currentElementTop, readLineY].every(Number.isFinite)) return 0;
  return currentElementTop - readLineY - anchor.offset;
}
