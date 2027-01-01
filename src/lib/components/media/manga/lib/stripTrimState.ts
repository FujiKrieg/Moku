export interface StripTrimPageIdentity {
  chapterId: string;
  localIndex: number;
}

export interface StripTrimPosition<T extends StripTrimPageIdentity> {
  /** New global index after removing pages from the start of the Long Strip. */
  centerIndex: number;
  /** The page identity that was active before trimming, preserved across reindexing. */
  page: T | null;
}

/**
 * Rebase the active Long Strip page when old chapter chunks are removed.
 * The currentPage must be captured from the pre-trim flat page list at
 * currentCenterIndex; its chapter-local identity must remain unchanged
 * even though its global index changes.
 */
export function rebaseStripTrimPosition<T extends StripTrimPageIdentity>(
  currentCenterIndex: number,
  removedPageCount: number,
  currentPage: T | undefined,
): StripTrimPosition<T> {
  const validCurrentIndex =
    Number.isSafeInteger(currentCenterIndex) && currentCenterIndex >= 0;
  const validRemovedCount =
    Number.isSafeInteger(removedPageCount) && removedPageCount >= 0;

  if (!validCurrentIndex || !validRemovedCount || currentCenterIndex < removedPageCount) {
    return { centerIndex: 0, page: null };
  }

  return {
    centerIndex: currentCenterIndex - removedPageCount,
    page: currentPage ?? null,
  };
}