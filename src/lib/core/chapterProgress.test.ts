import { test } from "node:test";
import assert from "node:assert/strict";
import type { Chapter as LocalChapter } from "#lib/types/chapter.ts";
import type { Chapter, ReadingProgress, TrackLink } from "#lib/server-adapters/types.ts";
import { applySavedChapterProgress, readingProgressForChapter, readingProgressFromChapters, trackerSyncNeedsChapterRefresh } from "#lib/core/chapterProgress.ts";

function progress(chapterId: string, completed = false): ReadingProgress {
  return {
    id: `progress-${chapterId}`,
    mediaId: "media-1",
    chapterId,
    progress: completed ? 1 : 0.45,
    completed,
    positionSeconds: null,
    durationSeconds: null,
    updatedAt: "2026-12-19T10:00:00Z",
  };
}

function chapter(chapterId: string, readingProgress: ReadingProgress | null): Pick<Chapter, "readingProgress"> {
  return { readingProgress };
}

test("extracts progress for a full chapter list in the original order", () => {
  const first = progress("chapter-1");
  const second = progress("chapter-2", true);
  const result = readingProgressFromChapters([
    chapter("chapter-1", first),
    chapter("chapter-2", second),
    chapter("chapter-3", null),
  ]);

  assert.deepEqual(result, [first, second]);
  assert.deepEqual(result.map(item => item.chapterId), ["chapter-1", "chapter-2"]);
});

test("returns an empty progress list when no chapters have reading state", () => {
  assert.deepEqual(readingProgressFromChapters([]), []);
  assert.deepEqual(readingProgressFromChapters([
    chapter("chapter-1", null),
    chapter("chapter-2", null),
  ]), []);
});

test("preserves unfinished and completed progress without recalculating values", () => {
  const unfinished = progress("chapter-7", false);
  const completed = progress("chapter-8", true);
  const result = readingProgressFromChapters([
    chapter("chapter-7", unfinished),
    chapter("chapter-8", completed),
  ]);

  assert.deepEqual(result, [unfinished, completed]);
  assert.equal(result[0].progress, 0.45);
  assert.equal(result[0].completed, false);
  assert.equal(result[1].progress, 1);
  assert.equal(result[1].completed, true);
});


function localChapter(sourceChapterNumber: number | null, read: boolean): Pick<LocalChapter, "sourceChapterNumber" | "read"> {
  return { sourceChapterNumber, read };
}

function trackerLink(lastChapterRead: number): Pick<TrackLink, "lastChapterRead"> {
  return { lastChapterRead };
}

test("skips a second chapter fetch when chapters already reflect tracker progress", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([
    localChapter(1, true),
    localChapter(2, true),
    localChapter(3, false),
  ], [trackerLink(2)]), false);
});

test("refreshes when tracker progress covers an unread numbered chapter", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([
    localChapter(1, true),
    localChapter(2, false),
    localChapter(3, false),
  ], [trackerLink(2)]), true);
});

test("does not refresh chapters above the synced watermark", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([
    localChapter(1, true),
    localChapter(2, false),
    localChapter(3, false),
  ], [trackerLink(1.5)]), false);
});

test("uses original source numbers and ignores title-inferred or unnumbered chapters", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([
    localChapter(null, false),
    localChapter(0, false),
  ], [trackerLink(20)]), false);
});

test("uses the highest synchronized tracker progress", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([
    localChapter(1, true),
    localChapter(2, false),
  ], [trackerLink(1), trackerLink(2)]), true);
});

test("keeps a retry when the initial chapter list is empty", () => {
  assert.equal(trackerSyncNeedsChapterRefresh([], [trackerLink(0)]), true);
  assert.equal(trackerSyncNeedsChapterRefresh([], []), false);
});


test("applies a saved update only to the exact chapter ID, not a same-number alternative", () => {
  const chapters = [
    {
      id: "chapter-ptbr",
      read: false,
      sourceId: "source-ptbr",
      readingProgress: { progress: 0.2, completed: false },
      chapterNumber: 18,
    },
    {
      id: "chapter-en",
      read: false,
      sourceId: "source-en",
      readingProgress: null,
      chapterNumber: 18,
    },
  ];

  const updated = applySavedChapterProgress(chapters, {
    chapterId: "chapter-en",
    progress: 0.65,
    completed: false,
  });

  assert.deepEqual(updated[0], chapters[0]);
  assert.deepEqual(updated[1], {
    ...chapters[1],
    readingProgress: { progress: 0.65, completed: false },
    read: false,
  });
});

test("marks only the exact completed chapter as read", () => {
  const chapters = [
    { id: "chapter-a", read: false, readingProgress: null },
    { id: "chapter-b", read: false, readingProgress: null },
  ];

  const updated = applySavedChapterProgress(chapters, {
    chapterId: "chapter-b",
    progress: 1,
    completed: true,
  });

  assert.equal(updated[0].read, false);
  assert.equal(updated[0].readingProgress, null);
  assert.equal(updated[1].read, true);
  assert.deepEqual(updated[1].readingProgress, { progress: 1, completed: true });
});


test("a current cached null progress overrides an older active chapter snapshot", () => {
  const stale = { progress: 0.72, completed: false };
  const result = readingProgressForChapter(
    [{ id: "chapter-exact", readingProgress: null }],
    { id: "chapter-exact", readingProgress: stale },
  );
  assert.equal(result, null);
});

test("cached chapter progress is selected by exact chapter ID, not chapter number", () => {
  const ptbr = { progress: 0.2, completed: false };
  const english = { progress: 0.8, completed: false };
  const result = readingProgressForChapter([
    { id: "chapter-ptbr", readingProgress: ptbr },
    { id: "chapter-en", readingProgress: english },
  ], { id: "chapter-en", readingProgress: ptbr });
  assert.deepEqual(result, english);
});

test("an active chapter snapshot is a fallback only when the chapter is not cached", () => {
  const stale = { progress: 0.72, completed: false };
  assert.deepEqual(readingProgressForChapter([], { id: "chapter-exact", readingProgress: stale }), stale);
  assert.equal(readingProgressForChapter([], null), null);
});
