import { test } from "node:test";
import assert from "node:assert/strict";
import { includeCssZoom, zoomPanOffset } from "#lib/components/media/manga/lib/readerZoomLayout.ts";

test("CSS zoom is included in the scale and translation of the drawn page", () => {
  assert.deepEqual(
    includeCssZoom({ scale: 1, x: 12, y: -8 }, "2"),
    { scale: 2, x: 24, y: -16 },
  );
});

test("transform scale and CSS zoom compose without double-counting", () => {
  assert.deepEqual(
    includeCssZoom({ scale: 1.5, x: 20, y: 10 }, 2),
    { scale: 3, x: 40, y: 20 },
  );
});

test("invalid or normal CSS zoom values fall back to one", () => {
  const original = { scale: 1.5, x: 20, y: 10 };
  assert.deepEqual(includeCssZoom(original, "normal"), original);
  assert.deepEqual(includeCssZoom(original, 0), original);
});

test("CSS zoom pan offset keeps the requested translation in screen pixels", () => {
  assert.equal(zoomPanOffset(40, 2), 20);
  assert.equal(zoomPanOffset(-12, 3), -4);
});
