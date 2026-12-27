import { test } from "node:test";
import assert from "node:assert/strict";
import { buildClientErrorReport } from "#lib/core/clientErrorDiagnostics.ts";

test("does not invent an HTTP status for browser runtime exceptions", () => {
  const report = buildClientErrorReport({
    source: "window.error",
    route: "/library",
    error: new TypeError("Cannot read property"),
  });

  assert.match(report, /source=window\.error/);
  assert.match(report, /status=-/);
  assert.match(report, /name=TypeError/);
});

test("preserves a real SvelteKit HTTP error status", () => {
  const report = buildClientErrorReport({
    source: "sveltekit",
    route: "/library",
    status: 500,
    error: new Error("Library route failed"),
  });

  assert.match(report, /status=500/);
});

test("redacts tokens and URLs from client diagnostic messages", () => {
  const report = buildClientErrorReport({
    source: "window.error",
    route: "/media/[id]",
    error: new Error("request token=secret-value failed at https://example.invalid/image"),
  });

  assert.doesNotMatch(report, /secret-value/);
  assert.ok(report.includes("https://example.invalid/image"));
  assert.ok(!report.includes("secret-value"));
});


test("keeps URL origin and path while dropping query strings and fragments", () => {
  const report = buildClientErrorReport({
    source: "window.error",
    route: "/",
    error: new Error("failed https://example.invalid/api/covers/entry?token=secret-value&session=secret#details"),
  });

  assert.ok(report.includes("https://example.invalid/api/covers/entry"));
  assert.ok(!report.includes("secret-value"));
  assert.ok(!report.includes("session="));
  assert.ok(!report.includes("#details"));
});

test("includes a bounded nested Error cause in the diagnostic", () => {
  const cause = new TypeError("decoder failed at https://cdn.example/image/abc123");
  const error = new Error("image request failed", { cause });
  const report = buildClientErrorReport({
    source: "sveltekit",
    route: "/",
    error,
  });

  assert.ok(report.includes("cause=TypeError: decoder failed"));
  assert.ok(report.includes("https://cdn.example/image/abc123"));
});
