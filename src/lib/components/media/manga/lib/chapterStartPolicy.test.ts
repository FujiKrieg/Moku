import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isChapterSwitch,
  resolveInitialChapterPage,
  resolveChapterNavigationPage,
} from "#lib/components/media/manga/lib/chapterStartPolicy.ts";

test("opening a route initially or reopening the same chapter is not a chapter switch", () => {
  assert.equal(isChapterSwitch(null, "chapter-a"), false);
  assert.equal(isChapterSwitch("chapter-a", "chapter-a"), false);
});

test("moving to a different chapter is a chapter switch", () => {
  assert.equal(isChapterSwitch("chapter-a", "chapter-b"), true);
});

test("a chapter switch starts at page one instead of reusing that chapter's old progress", () => {
  assert.equal(resolveInitialChapterPage("first", 0, 7, 10, true), 0);
});

test("reopening the same chapter keeps the exact saved page", () => {
  assert.equal(resolveInitialChapterPage("resume", 0, 7, 10, true), 7);
});

test("an explicit bookmark overrides the chapter-first policy", () => {
  assert.equal(resolveInitialChapterPage("first", 7, 9, 10, true), 7);
  assert.equal(resolveInitialChapterPage("first", 1, 9, 10, true), 1);
});

test("resume falls back to lastPageRead only for an unread chapter", () => {
  assert.equal(resolveInitialChapterPage("resume", 0, 0, 10, true), 10);
  assert.equal(resolveInitialChapterPage("resume", 0, 0, 10, false), 0);
});

test("invalid and non-positive resume page numbers do not produce a seek", () => {
  assert.equal(resolveInitialChapterPage("resume", 0, Number.NaN, -2, true), 0);
  assert.equal(resolveInitialChapterPage("first", 0, 99, 100, true), 0);
});


test("backward chapter turns start at the final physical page in Single and Long Strip", () => {
  assert.equal(resolveChapterNavigationPage("last", 28, false, 1, [], 6), 28);
  assert.equal(resolveChapterNavigationPage("last", 28, true, 1, [[1], [2, 3]], 6), 28);
});

test("Double forward boundary starts on page two only when another page exists", () => {
  assert.equal(resolveChapterNavigationPage("boundaryForward", 8, true, 1, [], 4), 2);
  assert.equal(resolveChapterNavigationPage("boundaryForward", 1, true, 1, [], 0), 1);
  assert.equal(resolveChapterNavigationPage("boundaryForward", 8, false, 1, [], 4), 1);
});

test("Double backward boundary respects the final spread and offset-spread layout", () => {
  assert.equal(
    resolveChapterNavigationPage("boundaryBack", 5, true, 1, [[1], [2, 3], [4, 5]], 2),
    5,
  );
  assert.equal(
    resolveChapterNavigationPage("boundaryBack", 5, true, 1, [[1], [2], [3, 4], [5]], 2),
    3,
  );
  assert.equal(
    resolveChapterNavigationPage("boundaryBack", 4, true, 1, [[1], [2], [3, 4]], 2),
    4,
  );
  assert.equal(resolveChapterNavigationPage("boundaryBack", 5, false, 1, [], 2), 5);
});

test("exact animated boundary targets are clamped to the new chapter page range", () => {
  assert.equal(resolveChapterNavigationPage("exact", 12, true, 7, [[1], [2, 3]], 0), 7);
  assert.equal(resolveChapterNavigationPage("exact", 12, true, 99, [[1], [2, 3]], 0), 12);
  assert.equal(resolveChapterNavigationPage("exact", 12, true, 0, [[1], [2, 3]], 0), 1);
  assert.equal(resolveChapterNavigationPage("last", 0, false, 1, [], 0), null);
});
