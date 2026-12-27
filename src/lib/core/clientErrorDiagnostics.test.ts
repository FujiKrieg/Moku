import { test } from "node:test";
import assert from "node:assert/strict";
import { buildClientErrorReport } from "#lib/core/clientErrorDiagnostics.ts";

test("client error report keeps the useful stack while redacting URLs and user profile names", () => {
  const error = new TypeError("Failed to load https://example.test/private/title?token=secret");
  error.stack = [
    "TypeError: Failed to load https://example.test/private/title?token=secret",
    "    at render (C:\\Users\\Matheus\\project\\src\\lib\\Home.svelte:42:7)",
  ].join("\n");

  const report = buildClientErrorReport({
    source: "sveltekit",
    route: "/media/[id]",
    status: 500,
    error,
  });

  assert.match(report, /source=sveltekit/);
  assert.match(report, /route=\/media/);
  assert.match(report, /status=500/);
  assert.match(report, /name=TypeError/);
  assert.match(report, /Home\.svelte:42:7/);
  assert.doesNotMatch(report, /Matheus|example\.test|secret|private\/title/);
});

test("non-Error rejections do not serialize arbitrary values", () => {
  const report = buildClientErrorReport({
    source: "unhandledrejection",
    route: "/search",
    error: { title: "sensitive user content" },
  });
  assert.match(report, /name=object/);
  assert.match(report, /Unhandled non-Error rejection/);
  assert.doesNotMatch(report, /sensitive user content/);
});

test("client error report bounds long messages and stacks", () => {
  const error = new Error("x".repeat(2_000));
  error.stack = "frame ".repeat(5_000);
  const report = buildClientErrorReport({ source: "window.error", error });
  assert.ok(report.length < 3_000);
});
