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
