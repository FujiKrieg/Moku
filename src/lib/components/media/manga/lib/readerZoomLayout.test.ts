import { test } from "node:test";
import assert from "node:assert/strict";
import { includeCssZoom, resolveDoubleSpreadFit, zoomPanOffset } from "#lib/components/media/manga/lib/readerZoomLayout.ts";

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


test("Double Fit Width uses the available width and may overflow vertically", () => {
  assert.deepEqual(
    resolveDoubleSpreadFit("width", 1200, 700, 1.2),
    { height: (1200 - 4) / 1.2, uncapped: true },
  );
});

test("Double Fit Height preserves the requested height even when the spread exceeds width", () => {
  assert.deepEqual(
    resolveDoubleSpreadFit("height", 900, 700, 2.0),
    { height: 700, uncapped: false },
  );
});

test("Double Screen and Fill constrain both axes", () => {
  assert.deepEqual(
    resolveDoubleSpreadFit("screen", 900, 700, 2.0),
    { height: (900 - 4) / 2, uncapped: false },
  );
  assert.deepEqual(
    resolveDoubleSpreadFit("fill", 1600, 600, 1.0),
    { height: 600, uncapped: false },
  );
  assert.deepEqual(
    resolveDoubleSpreadFit("fill", 500, 600, 1.0),
    { height: 496, uncapped: false },
  );
});

test("Double Fit Original keeps the fork's independent native-size page layout", () => {
  assert.deepEqual(
    resolveDoubleSpreadFit("original", 1200, 700, 1.2),
    { height: undefined, uncapped: false },
  );
});

test("Double fit falls back until its container and spread geometry are measurable", () => {
  assert.deepEqual(
    resolveDoubleSpreadFit("width", undefined, 700, 1.2),
    { height: undefined, uncapped: true },
  );
  assert.deepEqual(
    resolveDoubleSpreadFit("screen", 1200, 0, 1.2),
    { height: undefined, uncapped: false },
  );
});
