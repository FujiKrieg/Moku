import { test } from "node:test";
import assert from "node:assert/strict";
import { isReaderTransitionCurrent } from "#lib/components/media/manga/lib/readerTransitionGuard.ts";

test("a transition may commit while its original chapter and page remain active", () => {
  assert.equal(isReaderTransitionCurrent("chapter-a", 7, "chapter-a", 7), true);
});

test("a delayed transition cannot overwrite a page selected while it was animating", () => {
  assert.equal(isReaderTransitionCurrent("chapter-a", 3, "chapter-a", 7), false);
});

test("a delayed transition cannot commit after navigation changes chapters", () => {
  assert.equal(isReaderTransitionCurrent("chapter-a", 10, "chapter-b", 10), false);
});

test("a missing originating chapter never authorizes a transition commit", () => {
  assert.equal(isReaderTransitionCurrent(null, 1, null, 1), false);
});
