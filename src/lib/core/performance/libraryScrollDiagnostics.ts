export type LibraryScrollTabKind = "library" | "downloaded" | "folder";
export type LibraryScrollViewMode = "grid" | "list";

export interface LibraryScrollContext {
  tabKind: LibraryScrollTabKind;
  viewMode: LibraryScrollViewMode;
  itemCount: number;
  viewportWidthPx: number;
  viewportHeightPx: number;
  scrollHeightPx: number;
  columns: number;
  rowPitchPx: number;
  uiZoom: number;
  devicePixelRatio: number;
  overscanRows: number;
}

export interface LibraryScrollFrameInput {
  scrollTopPx: number;
  virtualStartIndex: number;
  virtualEndIndex: number;
  renderedItemCount: number;
  viewportHeightPx: number;
  scrollHeightPx: number;
}

export interface LibraryScrollFrameSample {
  frame: number;
  offsetMs: number;
  frameGapMs: number;
  scrollTopPx: number;
  deltaScrollPx: number;
  velocityPxPerSecond: number;
  virtualStartIndex: number;
  virtualEndIndex: number;
  renderedItemCount: number;
  viewportHeightPx: number;
  scrollHeightPx: number;
}

export interface LibraryScrollLongTaskSample {
  offsetMs: number;
  durationMs: number;
}

export interface LibraryScrollSession {
  id: number;
  startedAt: string;
  endedAt: string;
  durationMs: number;
  context: LibraryScrollContext;
  scrollEvents: number;
  frameCount: number;
  sampledFrameCount: number;
  droppedSampleCount: number;
  slowFrames32Ms: number;
  slowFrames50Ms: number;
  slowFrames100Ms: number;
  maxFrameGapMs: number;
  frameGapHistogram: {
    under16Ms: number;
    from16To24Ms: number;
    from24To32Ms: number;
    from32To50Ms: number;
    from50To100Ms: number;
    from100To250Ms: number;
    over250Ms: number;
  };
  directionChanges: number;
  totalScrollDistancePx: number;
  maxLongTaskDurationMs: number;
  droppedLongTaskCount: number;
  longTasks: LibraryScrollLongTaskSample[];
  samples: LibraryScrollFrameSample[];
}

interface ActiveSession extends Omit<LibraryScrollSession, "endedAt" | "durationMs"> {
  startedAtWallMs: number;
  startedAtMonotonicMs: number;
  lastFrameMonotonicMs: number | null;
  lastScrollTopPx: number | null;
  lastDirection: -1 | 0 | 1;
}

const MAX_SESSIONS = 24;
const MAX_FRAME_SAMPLES = 480;
const SAMPLE_EVERY_N_FRAMES = 12;
const FRAME_SAMPLE_THRESHOLD_MS = 24;
const activeSessions: ActiveSession[] = [];
let completedSessions: LibraryScrollSession[] = [];
let nextSessionId = 1;

function finiteNonNegative(value: number, fallback = 0): number {
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}

function safeInteger(value: number, fallback = 0): number {
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback;
}

function sanitizeContext(input: LibraryScrollContext): LibraryScrollContext {
  return {
    tabKind: input.tabKind,
    viewMode: input.viewMode,
    itemCount: safeInteger(input.itemCount),
    viewportWidthPx: Math.round(finiteNonNegative(input.viewportWidthPx)),
    viewportHeightPx: Math.round(finiteNonNegative(input.viewportHeightPx)),
    scrollHeightPx: Math.round(finiteNonNegative(input.scrollHeightPx)),
    columns: Math.max(1, safeInteger(input.columns, 1)),
    rowPitchPx: Math.round(finiteNonNegative(input.rowPitchPx) * 10) / 10,
    uiZoom: Math.round(finiteNonNegative(input.uiZoom, 1) * 1000) / 1000,
    devicePixelRatio: Math.round(finiteNonNegative(input.devicePixelRatio, 1) * 1000) / 1000,
    overscanRows: safeInteger(input.overscanRows),
  };
}

function emptyHistogram(): LibraryScrollSession["frameGapHistogram"] {
  return {
    under16Ms: 0,
    from16To24Ms: 0,
    from24To32Ms: 0,
    from32To50Ms: 0,
    from50To100Ms: 0,
    from100To250Ms: 0,
    over250Ms: 0,
  };
}

function updateGapHistogram(session: ActiveSession, gapMs: number): void {
  const histogram = session.frameGapHistogram;
  if (gapMs < 16) histogram.under16Ms++;
  else if (gapMs < 24) histogram.from16To24Ms++;
  else if (gapMs < 32) histogram.from24To32Ms++;
  else if (gapMs < 50) histogram.from32To50Ms++;
  else if (gapMs < 100) histogram.from50To100Ms++;
  else if (gapMs < 250) histogram.from100To250Ms++;
  else histogram.over250Ms++;
}

export function startLibraryScrollCapture(
  context: LibraryScrollContext,
  wallNowMs = Date.now(),
  monotonicNowMs = typeof performance !== "undefined" ? performance.now() : wallNowMs,
): number {
  if (activeSessions.length > 0) finishLibraryScrollCapture(wallNowMs);

  const id = nextSessionId++;
  activeSessions.push({
    id,
    startedAt: new Date(wallNowMs).toISOString(),
    startedAtWallMs: wallNowMs,
    startedAtMonotonicMs: monotonicNowMs,
    lastFrameMonotonicMs: null,
    lastScrollTopPx: null,
    lastDirection: 0,
    context: sanitizeContext(context),
    scrollEvents: 0,
    frameCount: 0,
    sampledFrameCount: 0,
    droppedSampleCount: 0,
    slowFrames32Ms: 0,
    slowFrames50Ms: 0,
    slowFrames100Ms: 0,
    maxFrameGapMs: 0,
    frameGapHistogram: emptyHistogram(),
    directionChanges: 0,
    totalScrollDistancePx: 0,
    maxLongTaskDurationMs: 0,
    droppedLongTaskCount: 0,
    longTasks: [],
    samples: [],
  });
  return id;
}

export function recordLibraryScrollEvent(scrollTopPx: number): void {
  const session = activeSessions[activeSessions.length - 1];
  if (!session) return;
  session.scrollEvents++;
  const next = finiteNonNegative(scrollTopPx);
  if (session.lastScrollTopPx !== null) {
    const delta = next - session.lastScrollTopPx;
    session.totalScrollDistancePx += Math.abs(delta);
    const direction: -1 | 0 | 1 = delta > 0.5 ? 1 : delta < -0.5 ? -1 : 0;
    if (direction !== 0 && session.lastDirection !== 0 && direction !== session.lastDirection) {
      session.directionChanges++;
    }
    if (direction !== 0) session.lastDirection = direction;
  }
  session.lastScrollTopPx = next;
}

export function recordLibraryScrollFrame(
  monotonicNowMs: number,
  input: LibraryScrollFrameInput,
): void {
  const session = activeSessions[activeSessions.length - 1];
  if (!session) return;

  const now = Number.isFinite(monotonicNowMs) ? monotonicNowMs : session.startedAtMonotonicMs;
  const scrollTop = finiteNonNegative(input.scrollTopPx);
  const previousFrameAt = session.lastFrameMonotonicMs;
  const frameGapMs = previousFrameAt === null ? 0 : Math.max(0, now - previousFrameAt);
  const previousScrollTop = session.lastScrollTopPx ?? scrollTop;
  const deltaScrollPx = scrollTop - previousScrollTop;

  if (previousFrameAt !== null) {
    session.frameCount++;
    session.maxFrameGapMs = Math.max(session.maxFrameGapMs, frameGapMs);
    updateGapHistogram(session, frameGapMs);
    if (frameGapMs >= 32) session.slowFrames32Ms++;
    if (frameGapMs >= 50) session.slowFrames50Ms++;
    if (frameGapMs >= 100) session.slowFrames100Ms++;
    session.totalScrollDistancePx += Math.abs(deltaScrollPx);
    const direction: -1 | 0 | 1 = deltaScrollPx > 0.5 ? 1 : deltaScrollPx < -0.5 ? -1 : 0;
    if (direction !== 0 && session.lastDirection !== 0 && direction !== session.lastDirection) {
      session.directionChanges++;
    }
    if (direction !== 0) session.lastDirection = direction;
  }

  const frameNumber = session.frameCount;
  if (previousFrameAt === null || frameNumber % SAMPLE_EVERY_N_FRAMES === 0 || frameGapMs >= FRAME_SAMPLE_THRESHOLD_MS) {
    const velocity = frameGapMs > 0 ? deltaScrollPx * 1000 / frameGapMs : 0;
    session.samples.push({
      frame: frameNumber,
      offsetMs: Math.max(0, Math.round(now - session.startedAtMonotonicMs)),
      frameGapMs: Math.round(frameGapMs * 10) / 10,
      scrollTopPx: Math.round(scrollTop),
      deltaScrollPx: Math.round(deltaScrollPx * 10) / 10,
      velocityPxPerSecond: Math.round(velocity * 10) / 10,
      virtualStartIndex: safeInteger(input.virtualStartIndex),
      virtualEndIndex: safeInteger(input.virtualEndIndex),
      renderedItemCount: safeInteger(input.renderedItemCount),
      viewportHeightPx: Math.round(finiteNonNegative(input.viewportHeightPx)),
      scrollHeightPx: Math.round(finiteNonNegative(input.scrollHeightPx)),
    });
    session.sampledFrameCount++;
    if (session.samples.length > MAX_FRAME_SAMPLES) {
      session.samples.shift();
      session.droppedSampleCount++;
    }
  }

  session.lastFrameMonotonicMs = now;
  session.lastScrollTopPx = scrollTop;
}

export function recordLibraryScrollLongTask(startTimeMs: number, durationMs: number): void {
  const session = activeSessions[activeSessions.length - 1];
  if (!session || !Number.isFinite(startTimeMs) || !Number.isFinite(durationMs) || durationMs < 50) return;
  session.maxLongTaskDurationMs = Math.max(session.maxLongTaskDurationMs, durationMs);
  session.longTasks.push({
    offsetMs: Math.max(0, Math.round(startTimeMs - session.startedAtMonotonicMs)),
    durationMs: Math.round(durationMs * 10) / 10,
  });
  if (session.longTasks.length > 80) {
    session.longTasks.shift();
    session.droppedLongTaskCount++;
  }
}

export function finishLibraryScrollCapture(wallNowMs = Date.now()): void {
  const session = activeSessions.pop();
  if (!session) return;

  const { startedAtWallMs, ...visible } = session;
  const completed: LibraryScrollSession = {
    ...visible,
    endedAt: new Date(wallNowMs).toISOString(),
    durationMs: Math.max(0, Math.round(wallNowMs - startedAtWallMs)),
    context: { ...visible.context },
    frameGapHistogram: { ...visible.frameGapHistogram },
    longTasks: visible.longTasks.map((task) => ({ ...task })),
    samples: visible.samples.map((sample) => ({ ...sample })),
  };
  completedSessions.push(completed);
  if (completedSessions.length > MAX_SESSIONS) {
    completedSessions = completedSessions.slice(-MAX_SESSIONS);
  }
}

export function getLibraryScrollDiagnosticsSnapshot(): {
  sessions: LibraryScrollSession[];
  activeSessionCount: number;
  totalRetainedFrameSamples: number;
} {
  const sessions = completedSessions.map((session) => ({
    ...session,
    context: { ...session.context },
    frameGapHistogram: { ...session.frameGapHistogram },
    longTasks: session.longTasks.map((task) => ({ ...task })),
    samples: session.samples.map((sample) => ({ ...sample })),
  }));
  return {
    sessions,
    activeSessionCount: activeSessions.length,
    totalRetainedFrameSamples: sessions.reduce((total, session) => total + session.samples.length, 0),
  };
}

export function buildLibraryScrollDiagnosticsReport(generatedAt = new Date().toISOString()): string {
  const snapshot = getLibraryScrollDiagnosticsSnapshot();
  return JSON.stringify({
    schemaVersion: 1,
    reportType: "moku.library-scroll-diagnostics",
    generatedAt,
    capturePolicy: {
      mode: "automatic-per-scroll-burst",
      stopAfterIdleMs: 450,
      maximumSessions: MAX_SESSIONS,
      maximumFrameSamplesPerSession: MAX_FRAME_SAMPLES,
      sampleEveryNFrames: SAMPLE_EVERY_N_FRAMES,
      alwaysRetainSlowFramesAtOrAboveMs: FRAME_SAMPLE_THRESHOLD_MS,
      identifiersAndMediaContentIncluded: false,
    },
    activeSessionCount: snapshot.activeSessionCount,
    totalRetainedFrameSamples: snapshot.totalRetainedFrameSamples,
    sessions: snapshot.sessions,
  }, null, 2);
}

export function clearLibraryScrollDiagnostics(): void {
  activeSessions.length = 0;
  completedSessions = [];
  nextSessionId = 1;
}
