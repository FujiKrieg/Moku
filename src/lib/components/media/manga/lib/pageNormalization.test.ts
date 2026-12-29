import { test } from "node:test";
import assert from "node:assert/strict";
import { decodedImageAspectRatio, medianPortraitAspect, shouldNormalizePortraitAspect } from "./pageNormalization.ts";

test("median uses portrait pages and ignores landscape spreads", () => {
  assert.equal(medianPortraitAspect([0.66, 1.48, 0.68, 0.67, 1.9]), 0.67);
});
test("requires enough portrait samples before choosing a target", () => {
  assert.equal(medianPortraitAspect([0.66, 0.67]), null);
  assert.equal(medianPortraitAspect([0.66, 0.67, 0.68]), 0.67);
});
test("only minor portrait aspect differences are normalized", () => {
  assert.equal(shouldNormalizePortraitAspect(0.70, 0.67), true);
  assert.equal(shouldNormalizePortraitAspect(0.82, 0.67), false);
  assert.equal(shouldNormalizePortraitAspect(1.45, 0.67), false);
});

test("decoded images expose their actual aspect ratio for stable strip layout", () => {
  assert.equal(decodedImageAspectRatio(800, 1600), 0.5);
  assert.equal(decodedImageAspectRatio(1600, 1000), 1.6);
});

test("decoded image aspect ratio rejects unusable dimensions", () => {
  assert.equal(decodedImageAspectRatio(0, 1200), null);
  assert.equal(decodedImageAspectRatio(1200, 0), null);
  assert.equal(decodedImageAspectRatio(-1, 1200), null);
  assert.equal(decodedImageAspectRatio(Number.NaN, 1200), null);
  assert.equal(decodedImageAspectRatio(1200, Number.POSITIVE_INFINITY), null);
});
