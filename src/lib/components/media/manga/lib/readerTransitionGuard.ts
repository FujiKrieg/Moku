/**
 * A page transition may commit only while the chapter and page it started
 * from are still active. User page selection can happen during an async flip.
 */
export function isReaderTransitionCurrent(
  expectedChapterId: string | null | undefined,
  expectedPage: number,
  activeChapterId: string | null | undefined,
  activePage: number,
): boolean {
  return expectedChapterId != null &&
    expectedChapterId === activeChapterId &&
    expectedPage === activePage;
}

/** Invalidates delayed navigation callbacks when the reader is explicitly repositioned. */
export class ReaderTransitionEpoch {
  private value = 0;

  begin(): number {
    this.value += 1;
    return this.value;
  }

  invalidate(): void {
    this.value += 1;
  }

  isCurrent(token: number): boolean {
    return token === this.value;
  }
}

/** Reset visual flags when a delayed turn is cancelled by a manual seek. */
export function cancelReaderTurnState(state: { turning: boolean; boundaryFading: boolean }): void {
  state.turning = false;
  state.boundaryFading = false;
}
