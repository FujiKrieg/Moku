import type { Chapter, ReadingProgress, TrackLink } from "#lib/server-adapters/types.ts";
import type { Chapter as LocalChapter } from "#lib/types/chapter.ts";

/**
 * Projects the per-chapter DataLoader field into the existing progress list
 * shape used by the reader. Preserves chapter order and ignores chapters
 * without reading history.
 */
export function readingProgressFromChapters(
  chapters: readonly Pick<Chapter, "readingProgress">[],
): ReadingProgress[] {
  const progress: ReadingProgress[] = [];
  for (const chapter of chapters) {
    if (chapter.readingProgress) progress.push(chapter.readingProgress);
  }
  return progress;
}

/**
 * The tracker sync only marks source-numbered chapters at or below the synced
 * watermark (the same predicate used by Tsunagu's MarkChaptersReadUpToNumber
 * SQL query). Avoid a second chapter-list request when the first response
 * already contains that state.
 *
 * An empty chapter list is treated conservatively: the initial fetch may have
 * failed, so keep the old retry behavior when a tracker link exists.
 */
/**
 * Applies a confirmed progress response to the matching persisted chapter only.
 * Chapter IDs are source-owned; chapter number or media title are not identities.
 */
export function applySavedChapterProgress<T extends {
  id: string;
  read: boolean;
  readingProgress?: { progress: number; completed: boolean } | null;
}>(
  chapters: readonly T[],
  saved: Pick<ReadingProgress, "chapterId" | "progress" | "completed">,
): T[] {
  return chapters.map((chapter) => chapter.id === saved.chapterId
    ? {
        ...chapter,
        readingProgress: { progress: saved.progress, completed: saved.completed },
        read: saved.completed,
      }
    : chapter
  );
}

/**
 * Reads the current chapter's progress from the authoritative chapter cache.
 * A cached null means the chapter has no saved progress and must override an
 * older activeChapter snapshot; fallback is used only while the chapter is not cached.
 */
export function readingProgressForChapter(
  chapters: readonly Pick<LocalChapter, "id" | "readingProgress">[],
  activeChapter: Pick<LocalChapter, "id" | "readingProgress"> | null | undefined,
): LocalChapter["readingProgress"] | null {
  if (!activeChapter) return null;
  const cached = chapters.find((item) => item.id === activeChapter.id);
  return cached ? cached.readingProgress ?? null : activeChapter.readingProgress ?? null;
}

export function trackerSyncNeedsChapterRefresh(
  chapters: readonly Pick<LocalChapter, "sourceChapterNumber" | "read">[],
  links: readonly Pick<TrackLink, "lastChapterRead">[],
): boolean {
  if (links.length === 0) return false;
  if (chapters.length === 0) return true;

  let syncedThrough = 0;
  for (const link of links) {
    if (Number.isFinite(link.lastChapterRead)) {
      syncedThrough = Math.max(syncedThrough, link.lastChapterRead);
    }
  }
  if (syncedThrough <= 0) return false;

  return chapters.some((chapter) => {
    const number = chapter.sourceChapterNumber;
    return typeof number === "number"
      && Number.isFinite(number)
      && number > 0
      && number <= syncedThrough
      && !chapter.read;
  });
}
