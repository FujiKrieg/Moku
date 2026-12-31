import { readerState } from "#lib/state/mangaReader.svelte.ts";
import { resolvePagedSeekTarget, resolveStripSeekIndex } from "./seekActivation.ts";
import { canFallbackAfterPeel, cancelReaderTurnState, isReaderTransitionCurrent, ReaderTransitionEpoch } from "./readerTransitionGuard.ts";
import { withServerAuth } from "#lib/core/net/serverFetch.ts";
import type { Chapter } from "#lib/types/index.ts";

interface Adjacent {
  prev: Chapter | null;
  next: Chapter | null;
}

export type PlayPeel = (dir: 1 | -1) => Promise<boolean>;

function advanceGroup(
  forward: boolean,
  adjacent: Adjacent,
  startBoundaryForward: (chapterId: string) => void,
  startBoundaryBack: (chapterId: string) => void,
) {
  if (!readerState.pageGroups.length) return;
  const gi = readerState.pageGroups.findIndex(g => g.includes(readerState.pageNumber));
  if (gi < 0) return;
  if (forward) {
    if (gi < readerState.pageGroups.length - 1) readerState.pageNumber = readerState.pageGroups[gi + 1][0];
    else if (adjacent.next) {
      const needsBoundaryOffset = readerState.pageGroups[gi]?.length === 1;
      readerState.openReader(adjacent.next);
      if (needsBoundaryOffset) startBoundaryForward(adjacent.next.id);
    }
    else readerState.closeReader();
  } else {
    if (gi > 0) readerState.pageNumber = readerState.pageGroups[gi - 1][0];
    else if (adjacent.prev) {
      readerState.openReader(adjacent.prev);
      startBoundaryBack(adjacent.prev.id);
    }
  }
}

// How long the fade back in waits for the new page to load before showing it anyway.
const TURN_LOAD_WAIT_MS = 400;
const transitionEpoch = new ReaderTransitionEpoch();
let timedTurnActive = false;

function cancelTimedTurnForSeek() {
  if (!timedTurnActive) return;
  transitionEpoch.invalidate();
  timedTurnActive = false;
  cancelReaderTurnState(readerState);
}

function shownPageUrls(): string[] {
  const urls  = readerState.pageUrls;
  const group = readerState.pageGroups.find(g => g.includes(readerState.pageNumber));
  return (group ?? [readerState.pageNumber]).map(p => urls[p - 1]).filter(Boolean);
}

function shownPagesLoaded(maxMs: number): Promise<void> {
  const loads = shownPageUrls().map(url => {
    const img = new Image();
    img.src = withServerAuth(url);
    return img.decode().catch(() => {});
  });
  return Promise.race([Promise.all(loads).then(() => {}), new Promise<void>(r => setTimeout(r, maxMs))]);
}

export async function animateTurn(transition: string, dir: 1 | -1, fn: () => void) {
  if (transition === "none" || !transition) { fn(); return; }
  if (readerState.turning) return;
  const chapterId = readerState.activeChapter?.id;
  const fromPage = readerState.pageNumber;
  const token = transitionEpoch.begin();
  timedTurnActive = true;
  readerState.turnDir = dir;
  readerState.turning = true;
  await new Promise(r => setTimeout(r, 100));
  if (!transitionEpoch.isCurrent(token) ||
      !isReaderTransitionCurrent(chapterId, fromPage, readerState.activeChapter?.id, readerState.pageNumber)) {
    if (transitionEpoch.isCurrent(token)) {
      timedTurnActive = false;
      readerState.turning = false;
    }
    return;
  }
  fn();
  await shownPagesLoaded(TURN_LOAD_WAIT_MS);
  if (transitionEpoch.isCurrent(token)) {
    timedTurnActive = false;
    readerState.turning = false;
  }
}

async function fadeAcrossBoundary(dir: 1 | -1, fn: () => void) {
  if (readerState.turning) return;
  const chapterId = readerState.activeChapter?.id;
  const fromPage = readerState.pageNumber;
  const token = transitionEpoch.begin();
  timedTurnActive = true;
  readerState.turnDir        = dir;
  readerState.turning        = true;
  readerState.boundaryFading = true;
  await new Promise(r => setTimeout(r, 100));
  if (!transitionEpoch.isCurrent(token) ||
      !isReaderTransitionCurrent(chapterId, fromPage, readerState.activeChapter?.id, readerState.pageNumber)) {
    if (transitionEpoch.isCurrent(token)) {
      timedTurnActive = false;
      readerState.turning = false;
      readerState.boundaryFading = false;
    }
    return;
  }
  fn();
  await new Promise(r => setTimeout(r, 20));
  if (transitionEpoch.isCurrent(token)) {
    timedTurnActive = false;
    readerState.turning       = false;
    readerState.boundaryFading = false;
  }
}

async function tryPeel(
  dir: 1 | -1,
  playPeel: PlayPeel | undefined,
  fallback: () => void,
) {
  if (!playPeel) { fallback(); return; }
  const fromChapterId = readerState.activeChapter?.id;
  const fromPage = readerState.pageNumber;
  const ok = await playPeel(dir);
  if (!ok && canFallbackAfterPeel(
    fromChapterId,
    fromPage,
    readerState.activeChapter?.id,
    readerState.pageNumber,
    readerState.turning,
  )) fallback();
}

export function goForward(
  style: string,
  transition: string,
  adjacent: Adjacent,
  lastPage: number,
  onMaybeMarkRead: () => void,
  startBoundaryForward: (chapterId: string) => void,
  playPeel?: PlayPeel,
) {
  if (readerState.loading) return;
  if (readerState.turning) return;
  if (style === "longstrip") {
    if (adjacent.next) { onMaybeMarkRead(); readerState.openReader(adjacent.next); }
    return;
  }
  if (style === "double" && readerState.pageGroups.length) {
    if (transition === "flip") {
      void tryPeel(1, playPeel, () => fadeAcrossBoundary(1, () => advanceGroup(true, adjacent, startBoundaryForward, () => {})));
      return;
    }
    animateTurn(transition, 1, () => advanceGroup(true, adjacent, startBoundaryForward, () => {}));
    return;
  }
  if (!readerState.pageUrls.length) return;
  if (readerState.pageNumber < lastPage) {
    if (transition === "flip") {
      void tryPeel(1, playPeel, () => { readerState.pageNumber++; });
      return;
    }
    animateTurn(transition, 1, () => { readerState.pageNumber++; });
  } else if (adjacent.next) {
    onMaybeMarkRead();
    readerState.openReader(adjacent.next);
  } else readerState.closeReader();
}

export function goBack(
  style: string,
  transition: string,
  adjacent: Adjacent,
  startAtLastPage: (chapterId: string) => void,
  startBoundaryBack: (chapterId: string) => void,
  playPeel?: PlayPeel,
) {
  if (readerState.loading) return;
  if (readerState.turning) return;
  if (style === "longstrip") {
    if (adjacent.prev) {
      readerState.openReader(adjacent.prev);
      startAtLastPage(adjacent.prev.id);
    }
    return;
  }
  if (style === "double" && readerState.pageGroups.length) {
    if (transition === "flip") {
      void tryPeel(-1, playPeel, () => fadeAcrossBoundary(-1, () => advanceGroup(false, adjacent, () => {}, startBoundaryBack)));
      return;
    }
    animateTurn(transition, -1, () => advanceGroup(false, adjacent, () => {}, startBoundaryBack));
    return;
  }
  if (!readerState.pageUrls.length) return;
  if (readerState.pageNumber > 1) {
    if (transition === "flip") {
      void tryPeel(-1, playPeel, () => { readerState.pageNumber--; });
      return;
    }
    animateTurn(transition, -1, () => { readerState.pageNumber--; });
  } else if (adjacent.prev) {
    readerState.openReader(adjacent.prev);
    startAtLastPage(adjacent.prev.id);
  }
}

export function jumpToPage(
  page: number,
  style: string,
  lastPage: number,
  scrollToFlatIndex: ((idx: number) => void) | null,
  activeChapterId: string,
  chunks: { chapterId: string; urls: string[] }[],
) {
  // A deliberate seek wins over a delayed fade/slide callback that has not
  // committed its page change yet.
  cancelTimedTurnForSeek();
  if (style === "longstrip") {
    if (!scrollToFlatIndex || !chunks.length) return;
    const targetIndex = resolveStripSeekIndex(page, activeChapterId, chunks);
    if (targetIndex !== null) scrollToFlatIndex(targetIndex);
    return;
  }
  const target = resolvePagedSeekTarget(page, style, lastPage, readerState.pageGroups);
  if (target !== null) readerState.pageNumber = target;
}
