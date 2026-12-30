import { test } from "node:test";
import assert from "node:assert/strict";
import { isChapterSwitch, resolveInitialChapterPage } from "#lib/components/media/manga/lib/chapterStartPolicy.ts";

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
