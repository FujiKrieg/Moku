import { test } from "node:test";
import assert from "node:assert/strict";
import { buildLibraryListFields } from "./libraryListFields.ts";

test("default library card fields omit latest-chapter loading", () => {
  const fields = buildLibraryListFields();
  assert.equal(fields.includes("latestChapter"), false);
  assert.ok(fields.includes("unreadCount"));
  assert.ok(fields.includes("downloadedCount"));
});

test("latest-chapter metadata is included when latest-uploaded sorting is active", () => {
  const fields = buildLibraryListFields(true);
  assert.ok(fields.includes("latestChapter { number uploadedAt }"));
});
