import { test } from "node:test";
import assert from "node:assert/strict";
import { canFallbackAfterPeel, cancelReaderTurnState, isReaderTransitionCurrent, ReaderTransitionEpoch } from "#lib/components/media/manga/lib/readerTransitionGuard.ts";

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

test("an explicit seek invalidates a pending delayed reader transition", () => {
  const epoch = new ReaderTransitionEpoch();
  const pending = epoch.begin();
  assert.equal(epoch.isCurrent(pending), true);

  epoch.invalidate();
  assert.equal(epoch.isCurrent(pending), false);
});

test("a newer reader transition owns completion after an older one is superseded", () => {
  const epoch = new ReaderTransitionEpoch();
  const oldTransition = epoch.begin();
  const currentTransition = epoch.begin();

  assert.equal(epoch.isCurrent(oldTransition), false);
  assert.equal(epoch.isCurrent(currentTransition), true);
});

test("cancelling a timed chapter-boundary turn clears both turning and fade state", () => {
  const state = { turning: true, boundaryFading: true };
  cancelReaderTurnState(state);
  assert.deepEqual(state, { turning: false, boundaryFading: false });
});

test("a superseded Long Strip seek cannot install an old position hold after its await", () => {
  const epoch = new ReaderTransitionEpoch();
  const oldSeek = epoch.begin();
  const latestSeek = epoch.begin();

  assert.equal(epoch.isCurrent(oldSeek), false);
  assert.equal(epoch.isCurrent(latestSeek), true);
});

test("replacing a Long Strip chapter invalidates its delayed resume restoration", () => {
  const epoch = new ReaderTransitionEpoch();
  const pendingRestore = epoch.begin();

  epoch.invalidate();

  assert.equal(epoch.isCurrent(pendingRestore), false);
});

test("manual Long Strip input invalidates a seek still waiting for its DOM tick", () => {
  const epoch = new ReaderTransitionEpoch();
  const pendingSeek = epoch.begin();

  // Wheel/drag takeover cancels the pending alignment before it can run.
  epoch.invalidate();

  assert.equal(epoch.isCurrent(pendingSeek), false);
});

test("a failed peel may fall back only while its exact chapter and page remain active", () => {
  assert.equal(canFallbackAfterPeel("chapter-a", 7, "chapter-a", 7, false), true);
});

test("a failed peel cannot advance a different chapter that happens to be on the same page", () => {
  // A chapter switch resets its page number to 1; the old fallback must not
  // interpret that matching number as the original turn still being current.
  assert.equal(canFallbackAfterPeel("chapter-a", 1, "chapter-b", 1, false), false);
});

test("a failed peel cannot overwrite a page selected while the image was decoding", () => {
  assert.equal(canFallbackAfterPeel("chapter-a", 3, "chapter-a", 7, false), false);
});

test("a failed peel cannot commit its fallback while another transition is active", () => {
  assert.equal(canFallbackAfterPeel("chapter-a", 3, "chapter-a", 3, true), false);
});
