export type ChapterStartPolicy = "resume" | "first";

/** A chapter switch is different from reopening the same chapter route. */
export function isChapterSwitch(
  previousChapterId: string | null | undefined,
  nextChapterId: string,
): boolean {
  return typeof previousChapterId === "string"
    && previousChapterId.length > 0
    && previousChapterId !== nextChapterId;
}

/**
 * Returns a positive 1-based page only when an explicit bookmark or valid
 * resume point should be applied. Zero means the reader's default first page.
 */
export function resolveInitialChapterPage(
  policy: ChapterStartPolicy,
  bookmarkPage: number,
  savedProgressPage: number,
  lastPageRead: number,
  chapterUnread: boolean,
): number {
  const validPage = (value: number) => Number.isSafeInteger(value) && value > 0;
  if (validPage(bookmarkPage)) return bookmarkPage;
  if (policy === "first") return 0;
  if (validPage(savedProgressPage)) return savedProgressPage;
  return chapterUnread && validPage(lastPageRead) ? lastPageRead : 0;
}


export type ChapterNavigationStart =
  | "first"
  | "chapterFirst"
  | "last"
  | "boundaryForward"
  | "boundaryBack"
  | "exact";

/**
 * Resolves an explicit page position requested by a chapter-boundary turn.
 * The groups are the same physical page groups used by the Double viewer.
 */
export function resolveChapterNavigationPage(
  position: ChapterNavigationStart,
  pageCount: number,
  doublePage: boolean,
  exactPage: number,
  pageGroups: readonly (readonly number[])[],
  resumePage: number,
): number | null {
  if (!Number.isSafeInteger(pageCount) || pageCount < 1) return null;
  const clamp = (page: number) => Math.max(1, Math.min(pageCount, page));

  switch (position) {
    case "last":
      return pageCount;
    case "boundaryForward":
      return doublePage && pageCount > 1 ? 2 : 1;
    case "boundaryBack": {
      if (!doublePage) return pageCount;
      const last = pageGroups[pageGroups.length - 1];
      if (last?.length === 1 && pageGroups.length > 1) {
        return pageGroups[pageGroups.length - 2]?.[0] ?? pageCount;
      }
      return pageCount;
    }
    case "exact":
      return Number.isSafeInteger(exactPage) && exactPage > 0 ? clamp(exactPage) : 1;
    case "first":
    case "chapterFirst":
      return Number.isSafeInteger(resumePage) && resumePage > 0 ? clamp(resumePage) : null;
  }
}
