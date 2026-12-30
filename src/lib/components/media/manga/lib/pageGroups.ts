/**
 * Build contiguous physical-page groups for the reader's double-page layout.
 * Every returned page number is guaranteed to exist in the supplied URL list.
 */
export function buildPageGroups(urls: readonly string[], offsetSpreads: boolean): number[][] {
  const pageCount = urls.length;
  if (pageCount === 0) return [];

  const groups: number[][] = [[1]];
  let page = 2;

  if (offsetSpreads && pageCount >= 2) {
    groups.push([2]);
    page = 3;
  }

  while (page <= pageCount) {
    if (page + 1 <= pageCount) groups.push([page, page + 1]);
    else groups.push([page]);
    page += 2;
  }

  return groups;
}

/**
 * Cache identity for a resolved paged-reader spread.
 *
 * Physical page numbers alone are not an identity: chapter changes commonly
 * reset the visible group to [1] or [2, 3]. Include the chapter and the exact
 * source URLs so a completed image from the previous chapter cannot satisfy
 * the new chapter's spread.
 */
export function pageGroupSourceKey(
  chapterIdentity: string,
  group: readonly number[],
  urls: readonly string[],
): string {
  return JSON.stringify([
    chapterIdentity,
    group.map(page => [page, urls[page - 1] ?? null]),
  ]);
}
