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
