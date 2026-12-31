import { tsunagu } from "#lib/server-adapters/tsunagu/index.ts";

export interface ReadPosition {
  mediaId: string;
  chapterId: string;
  page: number;
  offset: number;
  total: number;
  completed: boolean;
}

type ProgressPayload = Parameters<typeof tsunagu.updateReadingProgress>[0];
export type SaveReadingProgress = (payload: ProgressPayload) => ReturnType<typeof tsunagu.updateReadingProgress>;

const SAVE_AFTER_MS = 2_000;

// Debounces a settled reading position, but never lets a new chapter replace
// an unsent position from the previous chapter.
export class ProgressSaver {
  #pending: ReadPosition | null = null;
  #timer: ReturnType<typeof setTimeout> | null = null;
  #save: SaveReadingProgress;

  constructor(save: SaveReadingProgress = (payload) => tsunagu.updateReadingProgress(payload)) {
    this.#save = save;
  }

  queue(position: ReadPosition): void {
    if (
      this.#pending &&
      (this.#pending.chapterId !== position.chapterId || this.#pending.mediaId !== position.mediaId)
    ) {
      void this.flush();
    }
    this.#clearTimer();
    this.#pending = position;
    this.#timer = setTimeout(() => { void this.flush(); }, SAVE_AFTER_MS);
  }

  // A completed chapter no longer needs a resumable page position. A pending
  // position from a different chapter/media is still sent before it is cleared.
  finished(mediaId: string, chapterId: string): void {
    if (
      this.#pending &&
      (this.#pending.mediaId !== mediaId || this.#pending.chapterId !== chapterId)
    ) {
      void this.flush();
    }
    this.#clearTimer();
    this.#pending = null;
  }

  flush(): Promise<unknown> | undefined {
    this.#clearTimer();
    const position = this.#pending;
    this.#pending = null;
    if (!position) return;

    return this.#save({
      libraryEntryId: position.mediaId,
      chapterId: position.chapterId,
      progress: position.completed
        ? 1
        : Math.min(1, (position.page - 1 + position.offset) / position.total),
      completed: position.completed,
      page: position.page,
    }).catch(console.error);
  }

  #clearTimer(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = null;
  }
}
