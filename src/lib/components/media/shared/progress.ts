import { tsunagu } from "#lib/server-adapters/tsunagu/index.ts";
import { seriesState } from "#lib/state/series.svelte.ts";
import { applySavedChapterProgress } from "#lib/core/chapterProgress.ts";

type ProgressOpts = { completed?: boolean; positionSeconds?: number; durationSeconds?: number };

function activeMediaId(): string | null {
  const manga = seriesState.activeManga;
  return manga?.id ?? null;
}

export function reportProgress(chapterId: string, fraction: number, opts: ProgressOpts = {}, mediaId = activeMediaId()): Promise<void> {
  if (!mediaId) return Promise.resolve();
  return tsunagu.updateReadingProgress({
    libraryEntryId: mediaId,
    chapterId,
    progress: Math.max(0, Math.min(1, fraction)),
    completed: opts.completed,
    positionSeconds: opts.positionSeconds,
    durationSeconds: opts.durationSeconds,
  }).then(saved => {
    // The response belongs to this exact persisted chapter. Keep the local
    // source-scoped chapter snapshot fresh so reopening it doesn't read stale progress.
    seriesState.patchChapters(mediaId, chapters => applySavedChapterProgress(chapters, saved));
  }).catch(console.error);
}

export function throttledProgressReporter(minGapMs = 4000) {
  let last = 0;
  let pending: ReturnType<typeof setTimeout> | null = null;
  let send: (() => Promise<void>) | null = null;

  const fire = (): Promise<void> | undefined => {
    if (pending) { clearTimeout(pending); pending = null; }
    const s = send;
    send = null;
    if (!s) return;
    last = Date.now();
    return s();
  };

  const report = (chapterId: string, fraction: number, opts?: ProgressOpts) => {
    const mediaId = activeMediaId();
    send = () => reportProgress(chapterId, fraction, opts, mediaId);
    const wait = minGapMs - (Date.now() - last);
    if (wait <= 0) fire();
    else if (!pending) pending = setTimeout(fire, wait);
  };
  return Object.assign(report, { flush: fire });
}
