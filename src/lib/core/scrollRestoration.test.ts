import { test } from "node:test";
import assert from "node:assert/strict";
import {
  clampScrollRestorationTarget,
  isScrollRestorationReady,
} from "#lib/core/scrollRestoration.ts";

test("scroll restoration waits until the saved position is reachable", () => {
  assert.equal(isScrollRestorationReady(900, 899), true);
  assert.equal(isScrollRestorationReady(900, 898), false);
  assert.equal(isScrollRestorationReady(0, 0), true);
});

test("scroll restoration clamps only when the available content is shorter", () => {
  assert.equal(clampScrollRestorationTarget(900, 1_200), 900);
  assert.equal(clampScrollRestorationTarget(900, 700), 700);
  assert.equal(clampScrollRestorationTarget(-10, 700), 0);
  assert.equal(clampScrollRestorationTarget(Number.NaN, 700), 0);
});
