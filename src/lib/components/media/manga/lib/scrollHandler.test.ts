import { test } from "node:test";
import assert from "node:assert/strict";
import { findReadLineSlotIndex, readLineAlignmentDelta, ScrollAnchorCoordinator, scrollAnchorDelta } from "#lib/components/media/manga/lib/scrollHandler.ts";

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


test("the read-line slot is the page currently crossed by the reader, not automatically the next slot", () => {
  const slots = [
    { top: 0, bottom: 500 },
    { top: 500, bottom: 1_000 },
    { top: 1_000, bottom: 1_500 },
  ];
  const indexAt = (readLineY: number) => findReadLineSlotIndex(
    slots.length,
    readLineY,
    index => slots[index] ?? { top: Number.NaN, bottom: Number.NaN },
  );

  assert.equal(indexAt(250), 0);
  assert.equal(indexAt(750), 1);
  assert.equal(indexAt(1_250), 2);
});

test("read-line selection keeps the existing nearest-center behavior in gaps and on boundaries", () => {
  const slots = [
    { top: 0, bottom: 500 },
    { top: 600, bottom: 1_100 },
  ];
  const indexAt = (readLineY: number) => findReadLineSlotIndex(
    slots.length,
    readLineY,
    index => slots[index] ?? { top: Number.NaN, bottom: Number.NaN },
  );

  assert.equal(indexAt(500), 0);
  assert.equal(indexAt(525), 0);
  assert.equal(indexAt(550), 1);
  assert.equal(indexAt(575), 1);
});

test("anchoring the page under the read line avoids a false scroll correction when that page grows", () => {
  const before = [
    { top: 0, bottom: 500 },
    { top: 500, bottom: 1_000 },
  ];
  const currentIndex = findReadLineSlotIndex(
    before.length,
    250,
    index => before[index] ?? { top: Number.NaN, bottom: Number.NaN },
  );
  assert.equal(currentIndex, 0);

  const preservedOffset = before[currentIndex!].top - 250;
  const after = [
    { top: 0, bottom: 700 },
    { top: 700, bottom: 1_200 },
  ];
  const correction = after[currentIndex!].top - 250 - preservedOffset;
  assert.equal(correction, 0);

  // The previous "first slot whose top is below the line" anchor picked slot 1.
  // Its top moves by the 200px reflow and would incorrectly move the current page.
  const nextSlotOffset = before[1].top - 250;
  assert.equal(after[1].top - 250 - nextSlotOffset, 200);
});

test("read-line slot selection clamps to the last slot and rejects invalid geometry", () => {
  const slots = [
    { top: 0, bottom: 500 },
    { top: 500, bottom: 1_000 },
  ];
  const boundsAt = (index: number) => slots[index] ?? { top: Number.NaN, bottom: Number.NaN };

  assert.equal(findReadLineSlotIndex(2, 1_500, boundsAt), 1);
  assert.equal(findReadLineSlotIndex(2, Number.NaN, boundsAt), null);
  assert.equal(findReadLineSlotIndex(0, 250, boundsAt), null);
  assert.equal(findReadLineSlotIndex(-1, 250, boundsAt), null);
  assert.equal(findReadLineSlotIndex(2, 250, () => ({ top: Number.NaN, bottom: Number.NaN })), null);
});


test("Long Strip page tracking ignores small reversals around an adjacent-page boundary", () => {
  const slots = [
    { top: 0, bottom: 500 },
    { top: 500, bottom: 1_000 },
  ];
  const boundsAt = (index: number) => slots[index] ?? { top: Number.NaN, bottom: Number.NaN };

  // The midpoint is 500px; the 8% hysteresis band prevents small wheel jitter
  // from repeatedly changing the active page.
  assert.equal(findReadLineSlotIndex(2, 520, boundsAt, 0), 0);
  assert.equal(findReadLineSlotIndex(2, 541, boundsAt, 0), 1);
  assert.equal(findReadLineSlotIndex(2, 480, boundsAt, 1), 1);
  assert.equal(findReadLineSlotIndex(2, 459, boundsAt, 1), 0);
});

test("Long Strip page tracking still accepts deliberate multi-page scroll jumps", () => {
  const slots = Array.from({ length: 4 }, (_, index) => ({
    top: index * 500,
    bottom: (index + 1) * 500,
  }));
  const boundsAt = (index: number) => slots[index] ?? { top: Number.NaN, bottom: Number.NaN };

  assert.equal(findReadLineSlotIndex(4, 1_250, boundsAt, 0), 2);
});
