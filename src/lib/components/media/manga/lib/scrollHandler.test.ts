import { test } from "node:test";
import assert from "node:assert/strict";
import { readLineAlignmentDelta } from "#lib/components/media/manga/lib/scrollHandler.ts";

test("aligns the selected page center with the reader progress line", () => {
  assert.equal(readLineAlignmentDelta(120, 600, 520), -100);
});

test("supports restoring an exact fractional position within the selected page", () => {
  assert.equal(readLineAlignmentDelta(120, 600, 520, 0.25), -250);
});

test("clamps an invalid page offset to the page boundaries", () => {
  assert.equal(readLineAlignmentDelta(120, 600, 520, 2), 200);
  assert.equal(readLineAlignmentDelta(120, 600, 520, -1), -400);
});

test("ignores invalid geometry instead of producing a non-finite scroll delta", () => {
  assert.equal(readLineAlignmentDelta(Number.NaN, 600, 520), 0);
  assert.equal(readLineAlignmentDelta(120, 0, 520), 0);
});

import { ScrollAnchorCoordinator, scrollAnchorDelta } from "#lib/components/media/manga/lib/scrollHandler.ts";

test("concurrent image layout changes keep the first pending Long Strip anchor", () => {
  const anchors = new ScrollAnchorCoordinator<string>();
  const first = anchors.capture("page-a", 310, 250);
  const later = anchors.capture("page-b", 420, 250);

  assert.ok(first);
  assert.equal(later, first);
  assert.equal(anchors.current()?.element, "page-a");
  assert.equal(scrollAnchorDelta(first, 510, 250), 200);
  assert.equal(anchors.take(), first);
  assert.equal(anchors.current(), null);
});

test("a new Long Strip anchor can be captured after the previous frame is restored", () => {
  const anchors = new ScrollAnchorCoordinator<string>();
  const first = anchors.capture("page-a", 310, 250);
  assert.ok(first);
  assert.equal(anchors.take(), first);

  const second = anchors.capture("page-b", 620, 250);
  assert.ok(second);
  assert.equal(second.element, "page-b");
  assert.equal(second.offset, 370);
  assert.equal(scrollAnchorDelta(second, 700, 250), 80);
});

test("scroll anchor restoration ignores non-finite geometry", () => {
  const anchors = new ScrollAnchorCoordinator<string>();
  assert.equal(anchors.capture("page-a", Number.NaN, 250), null);
  const anchor = anchors.capture("page-a", 310, 250);
  assert.ok(anchor);
  assert.equal(scrollAnchorDelta(anchor, Number.POSITIVE_INFINITY, 250), 0);
});

test("manual scroll takeover clears a pending image-reflow anchor", () => {
  const anchors = new ScrollAnchorCoordinator<string>();
  const captured = anchors.capture("page-before-scroll", 310, 250);
  assert.ok(captured);

  // Manual wheel/drag input invalidates the pending frame restoration.
  anchors.clear();

  assert.equal(anchors.current(), null);
  assert.equal(anchors.take(), null);
});
