import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPageGroups } from "#lib/components/media/manga/lib/pageGroups.ts";
import { canCommitSeek, consumePointerGeneratedClick, consumeSeekRootClick, resolvePagedSeekTarget, resolveSeekReleaseSlot, resolveSeekSlotTarget, resolveStripSeekIndex, SeekActivationGuard } from "#lib/components/media/manga/lib/seekActivation.ts";

test("the native click after pointer-up is consumed instead of seeking twice", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(7);

  assert.equal(guard.finishPointer(7), true);
  assert.equal(guard.consumeClick(), true);
  assert.equal(guard.consumeClick(), false);
});

test("keyboard activation without a preceding pointer gesture is preserved", () => {
  const guard = new SeekActivationGuard();

  assert.equal(guard.consumeClick(), false);
});

test("an unrelated pointer cannot finish the active seek gesture", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(7);

  assert.equal(guard.finishPointer(8), false);
  assert.equal(guard.finishPointer(7), true);
  assert.equal(guard.consumeClick(), true);
});

test("a cancelled gesture can clear its pending click guard", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(7);
  assert.equal(guard.finishPointer(7, false), true);

  assert.equal(guard.consumeClick(), false);
});

test("the segment under the pointer at release wins over a stale hover segment", () => {
  assert.equal(resolveSeekReleaseSlot(20, 15), 20);
});

test("drag release outside the bar keeps the last hovered segment", () => {
  assert.equal(resolveSeekReleaseSlot(null, 15), 15);
});

test("release without a segment or hover target does not seek", () => {
  assert.equal(resolveSeekReleaseSlot(null, null), null);
});


test("a seek commits only while the original chapter and page layout are current", () => {
  assert.equal(canCommitSeek("manga-1:chapter-3:double:24:2-3", "manga-1:chapter-3:double:24:2-3", false), true);
});

test("a seek is discarded when the reader changes chapter during the gesture", () => {
  assert.equal(canCommitSeek("manga-1:chapter-3:single:24:", "manga-1:chapter-4:single:28:", false), false);
});

test("a seek is discarded when the page layout changes during the gesture", () => {
  assert.equal(canCommitSeek("manga-1:chapter-3:double:24:1,2-3", "manga-1:chapter-3:single:24:", false), false);
});

test("a seek is discarded while a new page inventory is loading", () => {
  assert.equal(canCommitSeek("manga-1:chapter-3:single:24:", "manga-1:chapter-3:single:24:", true), false);
});

test("a seek without a captured context cannot commit", () => {
  assert.equal(canCommitSeek(null, "manga-1:chapter-3:single:24:", false), false);
});


test("pointer click suppression remains active across a later event-loop turn", async () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(12);
  assert.equal(guard.finishPointer(12), true);

  await new Promise<void>(resolve => setTimeout(resolve, 0));
  assert.equal(guard.consumeClick(), true);
  assert.equal(guard.consumeClick(), false);
});

test("a pointer cancel does not suppress the next independent mouse click", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(21);

  assert.equal(guard.finishPointer(21, false), true);
  assert.equal(guard.consumeClick(), false);
});


test("a pointer-generated click can be consumed at the window when drag release targets the track", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(31);
  assert.equal(guard.finishPointer(31), true);

  // A click between sibling segments may target their common track ancestor,
  // bypassing the segment's own onclick handler.
  assert.equal(consumePointerGeneratedClick(guard, 1), true);
  assert.equal(consumePointerGeneratedClick(guard, 1), false);
});

test("keyboard clicks do not consume a pending pointer-generated click guard", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(32);
  assert.equal(guard.finishPointer(32), true);

  assert.equal(consumePointerGeneratedClick(guard, 0), false);
  assert.equal(consumePointerGeneratedClick(guard, 1), true);
});


test("Single and Long Strip slots map directly to their chapter-local physical page", () => {
  assert.equal(resolveSeekSlotTarget("single", 20, []), 20);
  assert.equal(resolveSeekSlotTarget("longstrip", 28, []), 28);
});

test("Double slots resolve to the first physical page in the matching spread", () => {
  const groups = [[1], [2, 3], [4, 5], [6, 7]];
  assert.equal(resolveSeekSlotTarget("double", 1, groups), 1);
  assert.equal(resolveSeekSlotTarget("double", 2, groups), 2);
  assert.equal(resolveSeekSlotTarget("double", 3, groups), 4);
  assert.equal(resolveSeekSlotTarget("double", 4, groups), 6);
});

test("Double mode does not fall back to treating an unavailable slot as a physical page", () => {
  assert.equal(resolveSeekSlotTarget("double", 13, []), null);
  assert.equal(resolveSeekSlotTarget("double", 5, [[1], [2, 3]]), null);
  assert.equal(resolveSeekSlotTarget("double", 0, [[1]]), null);
  assert.equal(resolveSeekSlotTarget("double", 1.5, [[1]]), null);
});


test("Long Strip seek resolves the local page inside the exact visible chapter", () => {
  const chunks = [
    { chapterId: "chapter-a", urls: ["a1", "a2", "a3"] },
    { chapterId: "chapter-b", urls: ["b1", "b2"] },
    { chapterId: "chapter-c", urls: ["c1", "c2", "c3", "c4"] },
  ];

  assert.equal(resolveStripSeekIndex(1, "chapter-a", chunks), 0);
  assert.equal(resolveStripSeekIndex(3, "chapter-a", chunks), 2);
  assert.equal(resolveStripSeekIndex(1, "chapter-b", chunks), 3);
  assert.equal(resolveStripSeekIndex(2, "chapter-b", chunks), 4);
  assert.equal(resolveStripSeekIndex(4, "chapter-c", chunks), 8);
});

test("Long Strip seek refuses to guess the first chapter when the active chapter is absent", () => {
  const chunks = [
    { chapterId: "chapter-a", urls: ["a1", "a2"] },
    { chapterId: "chapter-c", urls: ["c1", "c2"] },
  ];

  assert.equal(resolveStripSeekIndex(1, "chapter-b", chunks), null);
  assert.equal(resolveStripSeekIndex(1, "", chunks), null);
  assert.equal(resolveStripSeekIndex(0, "chapter-a", chunks), null);
  assert.equal(resolveStripSeekIndex(1.5, "chapter-a", chunks), null);
  assert.equal(resolveStripSeekIndex(3, "chapter-a", chunks), null);
  assert.equal(resolveStripSeekIndex(1, "chapter-c", chunks), 2);
});


test("a zero-detail touch click is consumed while a zero-detail keyboard click is preserved", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(43);
  assert.equal(guard.finishPointer(43), true);
  assert.equal(consumePointerGeneratedClick(guard, 0, "touch"), true);
  assert.equal(consumePointerGeneratedClick(guard, 0, ""), false);
});


test("a click outside the progress controls clears an abandoned pointer-click guard", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(51);
  assert.equal(guard.finishPointer(51), true);

  assert.equal(consumeSeekRootClick(guard, false, 1), false);
  assert.equal(consumeSeekRootClick(guard, true, 1), false);
});

test("the generated click is consumed only while it remains inside the progress controls", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(52);
  assert.equal(guard.finishPointer(52), true);

  assert.equal(consumeSeekRootClick(guard, true, 1), true);
  assert.equal(consumeSeekRootClick(guard, true, 1), false);
});

test("keyboard activation inside the progress controls does not consume a pointer guard", () => {
  const guard = new SeekActivationGuard();
  guard.beginPointer(53);
  assert.equal(guard.finishPointer(53), true);

  assert.equal(consumeSeekRootClick(guard, true, 0), false);
  assert.equal(consumeSeekRootClick(guard, true, 1), true);
});

test("Single mode maps first, intermediate, and final progress slots to the same physical page", () => {
  assert.equal(resolveSeekSlotTarget("single", 1, []), 1);
  assert.equal(resolveSeekSlotTarget("single", 7, []), 7);
  assert.equal(resolveSeekSlotTarget("single", 10, []), 10);
});

test("Double mode maps visible spread slots to the first physical page in each spread", () => {
  const groups = [[1], [2, 3], [4, 5], [6, 7], [8, 9], [10]];
  assert.equal(resolveSeekSlotTarget("double", 1, groups), 1);
  assert.equal(resolveSeekSlotTarget("double", 4, groups), 6);
  assert.equal(resolveSeekSlotTarget("double", 6, groups), 10);
});

test("Long Strip maps the first, intermediate, and final local page without changing chapter order", () => {
  const chunks = [
    { chapterId: "chapter-a", urls: Array.from({ length: 10 }, (_, i) => `a${i + 1}`) },
    { chapterId: "chapter-b", urls: Array.from({ length: 10 }, (_, i) => `b${i + 1}`) },
  ];
  assert.equal(resolveStripSeekIndex(1, "chapter-b", chunks), 10);
  assert.equal(resolveStripSeekIndex(7, "chapter-b", chunks), 16);
  assert.equal(resolveStripSeekIndex(10, "chapter-b", chunks), 19);
});

test("page picker preserves 1-based Single targets at first, intermediate, and final pages", () => {
  assert.equal(resolvePagedSeekTarget(1, "single", 10, []), 1);
  assert.equal(resolvePagedSeekTarget(7, "single", 10, []), 7);
  assert.equal(resolvePagedSeekTarget(10, "single", 10, []), 10);
});

test("page picker preserves the requested physical page inside its Double spread", () => {
  const groups = [[1], [2, 3], [4, 5], [6, 7], [8, 9], [10]];
  assert.equal(resolvePagedSeekTarget(1, "double", 10, groups), 1);
  assert.equal(resolvePagedSeekTarget(7, "double", 10, groups), 7);
  assert.equal(resolvePagedSeekTarget(10, "double", 10, groups), 10);
});

test("page picker rejects invalid pages and keeps Single-equivalent mapping when Double groups are unavailable", () => {
  assert.equal(resolvePagedSeekTarget(0, "single", 10, []), null);
  assert.equal(resolvePagedSeekTarget(7, "double", 10, []), 7);
  assert.equal(resolvePagedSeekTarget(11, "double", 10, [[1], [2, 3], [4, 5], [6, 7], [8, 9], [10]]), 10);
  assert.equal(resolvePagedSeekTarget(7, "double", 10, [[1], [2, 3]]), null);
});

test("page selection resolves the original source URL at physical pages 1, 7 and 10 in every reader mode", () => {
  const urls = Array.from({ length: 10 }, (_, index) => `source-page-${index + 1}`);
  const groups = buildPageGroups(urls, false);
  const chunk = [{ chapterId: "chapter-exact", urls }];

  for (const page of [1, 7, 10]) {
    const single = resolvePagedSeekTarget(page, "single", urls.length, []);
    assert.ok(single);
    assert.equal(urls[single - 1], `source-page-${page}`);

    const double = resolvePagedSeekTarget(page, "double", urls.length, groups);
    assert.equal(double, page);
    const spread = groups.find(group => group.includes(double));
    assert.ok(spread?.includes(page), `Double spread must contain physical page ${page}`);
    assert.equal(urls[double - 1], `source-page-${page}`);

    const stripIndex = resolveStripSeekIndex(page, "chapter-exact", chunk);
    assert.notEqual(stripIndex, null);
    assert.equal(urls[stripIndex!], `source-page-${page}`);
  }
});


test("offset Double spreads keep even page selections 18 and 40 instead of reverting to 17 and 39", () => {
  const urls = Array.from({ length: 60 }, (_, index) => `page-${index + 1}`);
  const groups = buildPageGroups(urls, true);

  for (const page of [18, 40]) {
    const target = resolvePagedSeekTarget(page, "double", urls.length, groups);
    assert.equal(target, page);
    const spread = groups.find(group => group.includes(page));
    assert.ok(spread?.includes(target!), `the spread must contain requested physical page ${page}`);
  }
});
