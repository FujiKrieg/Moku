import { test } from "node:test";
import assert from "node:assert/strict";
import { mapWithConcurrency } from "#lib/core/cover/mapWithConcurrency.ts";

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

test("runs no more than the configured number of asynchronous tasks at once", async () => {
  let active = 0;
  let maximumActive = 0;

  const result = await mapWithConcurrency(
    [0, 1, 2, 3, 4, 5, 6, 7],
    3,
    async (value) => {
      active++;
      maximumActive = Math.max(maximumActive, active);
      await delay(4);
      active--;
      return value * 2;
    },
  );

  assert.equal(maximumActive, 3);
  assert.deepEqual(result, [0, 2, 4, 6, 8, 10, 12, 14]);
});

test("preserves input order even when tasks finish out of order", async () => {
  const result = await mapWithConcurrency(
    [30, 10, 20],
    3,
    async (delayMs, index) => {
      await delay(delayMs);
      return `result-${index}`;
    },
  );

  assert.deepEqual(result, ["result-0", "result-1", "result-2"]);
});

test("aborting stops the batch from scheduling more tasks", async () => {
  const controller = new AbortController();
  const started: number[] = [];

  const pending = mapWithConcurrency(
    [0, 1, 2, 3, 4],
    2,
    async (value, _index, signal) => {
      started.push(value);
      await new Promise<void>((resolve) => {
        signal?.addEventListener("abort", () => resolve(), { once: true });
      });
      return value;
    },
    controller.signal,
  );

  await delay(0);
  controller.abort();

  await assert.rejects(pending, (error: unknown) =>
    error instanceof Error && error.name === "AbortError",
  );
  assert.deepEqual(started, [0, 1]);
});

test("does not schedule work when the signal is already aborted", async () => {
  const controller = new AbortController();
  controller.abort();
  let started = false;

  await assert.rejects(
    mapWithConcurrency([1], 1, async () => {
      started = true;
      return 1;
    }, controller.signal),
    (error: unknown) => error instanceof Error && error.name === "AbortError",
  );
  assert.equal(started, false);
});

test("empty batches complete without invoking the mapper", async () => {
  let started = false;
  const result = await mapWithConcurrency([], 4, async () => {
    started = true;
    return 1;
  });

  assert.deepEqual(result, []);
  assert.equal(started, false);
});
