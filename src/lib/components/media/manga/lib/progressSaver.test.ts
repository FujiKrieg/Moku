import { test } from "node:test";
import assert from "node:assert/strict";
import { ProgressSaver } from "#lib/components/media/manga/lib/progressSaver.ts";

const position = (mediaId: string, chapterId: string, page: number, completed = false) => ({
  mediaId,
  chapterId,
  page,
  offset: 0.25,
  total: 10,
  completed,
});

test("replacing a pending chapter flushes its last position before queuing the new chapter", async () => {
  const saved: unknown[] = [];
  const saver = new ProgressSaver(async payload => { saved.push(payload); });

  saver.queue(position("media-1", "chapter-1", 7));
  saver.queue(position("media-1", "chapter-2", 2));
  await saver.flush();

  assert.deepEqual(saved, [
    {
      libraryEntryId: "media-1",
      chapterId: "chapter-1",
      progress: 0.625,
      completed: false,
      page: 7,
    },
    {
      libraryEntryId: "media-1",
      chapterId: "chapter-2",
      progress: 0.125,
      completed: false,
      page: 2,
    },
  ]);
});

test("positions within the same chapter are coalesced to the latest settled page", async () => {
  const saved: unknown[] = [];
  const saver = new ProgressSaver(async payload => { saved.push(payload); });

  saver.queue(position("media-1", "chapter-1", 3));
  saver.queue(position("media-1", "chapter-1", 5));
  await saver.flush();

  assert.equal(saved.length, 1);
  assert.deepEqual(saved[0], {
    libraryEntryId: "media-1",
    chapterId: "chapter-1",
    progress: 0.425,
    completed: false,
    page: 5,
  });
});

test("a completed chapter sends progress 1 and keeps the completion flag", async () => {
  const saved: unknown[] = [];
  const saver = new ProgressSaver(async payload => { saved.push(payload); });

  saver.queue(position("media-1", "chapter-1", 10, true));
  await saver.flush();

  assert.deepEqual(saved, [{
    libraryEntryId: "media-1",
    chapterId: "chapter-1",
    progress: 1,
    completed: true,
    page: 10,
  }]);
});

test("marking the current chapter finished discards its stale resume position", async () => {
  const saved: unknown[] = [];
  const saver = new ProgressSaver(async payload => { saved.push(payload); });

  saver.queue(position("media-1", "chapter-1", 8));
  saver.finished("media-1", "chapter-1");

  assert.equal(await saver.flush(), undefined);
  assert.deepEqual(saved, []);
});

test("finishing a different chapter flushes the pending chapter first", async () => {
  const saved: unknown[] = [];
  const saver = new ProgressSaver(async payload => { saved.push(payload); });

  saver.queue(position("media-1", "chapter-1", 8));
  saver.finished("media-1", "chapter-2");
  await Promise.resolve();

  assert.equal(saved.length, 1);
  assert.equal((saved[0] as { chapterId: string }).chapterId, "chapter-1");
});
