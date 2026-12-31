import { test } from "node:test";
import assert from "node:assert/strict";
import { rebaseStripTrimPosition } from "#lib/components/media/manga/lib/stripTrimState.ts";

type Page = { chapterId: string; localIndex: number; total: number };

function makePages(chapterId: string, total: number): Page[] {
  return Array.from({ length: total }, (_, localIndex) => ({ chapterId, localIndex, total }));
}

test("trimming earlier chapters rebases the global index without changing chapter-local page identity", () => {
  const flatPages = [
    ...makePages("chapter-1", 2),
    ...makePages("chapter-2", 3),
    ...makePages("chapter-3", 4),
  ];
  const currentCenterIndex = 7;
  const currentPage = flatPages[currentCenterIndex];

  const result = rebaseStripTrimPosition(currentCenterIndex, 5, currentPage);

  assert.equal(result.centerIndex, 2);
  assert.deepEqual(result.page, { chapterId: "chapter-3", localIndex: 2, total: 4 });
  assert.equal(result.page?.localIndex + 1, 3);
});

test("trimming to the first page of the retained chapter produces index zero", () => {
  const currentPage = { chapterId: "chapter-3", localIndex: 0, total: 4 };
  const result = rebaseStripTrimPosition(5, 5, currentPage);
  assert.equal(result.centerIndex, 0);
  assert.equal(result.page?.chapterId, "chapter-3");
  assert.equal(result.page?.localIndex, 0);
});

test("a trim that would remove the tracked page fails closed without retaining stale page identity", () => {
  const currentPage = { chapterId: "chapter-1", localIndex: 1, total: 2 };
  const result = rebaseStripTrimPosition(1, 5, currentPage);
  assert.equal(result.centerIndex, 0);
  assert.equal(result.page, null);
});

test("invalid indices or removed counts fail closed", () => {
  const page = { chapterId: "chapter-2", localIndex: 0 };
  assert.deepEqual(rebaseStripTrimPosition(-1, 2, page), { centerIndex: 0, page: null });
  assert.deepEqual(rebaseStripTrimPosition(3, -1, page), { centerIndex: 0, page: null });
  assert.deepEqual(rebaseStripTrimPosition(3, Number.NaN, page), { centerIndex: 0, page: null });
  assert.deepEqual(rebaseStripTrimPosition(Number.POSITIVE_INFINITY, 2, page), { centerIndex: 0, page: null });
});