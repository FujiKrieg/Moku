import { test } from "node:test";
import assert from "node:assert/strict";
import { beforeQuit, flushBeforeQuit } from "#lib/state/quit.svelte.ts";

test("flushes registered reader hooks and app persistence before returning", async () => {
  const completed = new Set<string>();
  const unregister = beforeQuit(async () => {
    await Promise.resolve();
    completed.add("reader");
  });

  try {
    await flushBeforeQuit([
      async () => { completed.add("history"); },
      async () => { completed.add("settings"); },
    ]);
    assert.deepEqual([...completed].sort(), ["history", "reader", "settings"]);
  } finally {
    unregister();
  }
});

test("continues shutdown when one registered hook rejects", async () => {
  let otherHookRan = false;
  const unregister = beforeQuit(() => Promise.reject(new Error("temporary save failure")));

  try {
    await flushBeforeQuit([() => { otherHookRan = true; }]);
    assert.equal(otherHookRan, true);
  } finally {
    unregister();
  }
});

test("unregistered reader hooks are not called during a later quit", async () => {
  let called = false;
  const unregister = beforeQuit(() => { called = true; });
  unregister();

  await flushBeforeQuit();
  assert.equal(called, false);
});
