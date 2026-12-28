import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildLibraryScrollDiagnosticsReport,
  clearLibraryScrollDiagnostics,
  finishLibraryScrollCapture,
  getLibraryScrollDiagnosticsSnapshot,
  recordLibraryScrollEvent,
  recordLibraryScrollFrame,
  recordLibraryScrollLongTask,
  recordLibraryScrollImageResult,
  startLibraryScrollCapture,
} from "./libraryScrollDiagnostics.ts";

const context = {
  tabKind: "library" as const,
  viewMode: "grid" as const,
  itemCount: 453,
  viewportWidthPx: 1460,
  viewportHeightPx: 820,
  scrollHeightPx: 18400,
  columns: 6,
  rowPitchPx: 286,
  uiZoom: 1.25,
  devicePixelRatio: 1,
  platformScaleFactor: 1.25,
  overscanRows: 6,
};

test("captures scroll frame gaps, virtual window movement and aggregate counts", () => {
  clearLibraryScrollDiagnostics();
  startLibraryScrollCapture(context, 1_800_000_000_000, 1000);
  recordLibraryScrollEvent(0);
  recordLibraryScrollFrame(1016, {
    scrollTopPx: 12, virtualStartIndex: 0, virtualEndIndex: 72,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  recordLibraryScrollEvent(42);
  recordLibraryScrollFrame(1032, {
    scrollTopPx: 42, virtualStartIndex: 0, virtualEndIndex: 72,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  // A scroll event between frames must not reset the RAF velocity baseline.
  recordLibraryScrollEvent(48);
  recordLibraryScrollFrame(1112, {
    scrollTopPx: 186, virtualStartIndex: 12, virtualEndIndex: 84,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  recordLibraryScrollFrame(1225, {
    scrollTopPx: 260, virtualStartIndex: 18, virtualEndIndex: 90,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  recordLibraryScrollLongTask(1090, 74.6);
  recordLibraryScrollLongTask(1130, 180);
  finishLibraryScrollCapture(1_800_000_000_840);

  const snapshot = getLibraryScrollDiagnosticsSnapshot();
  assert.equal(snapshot.sessions.length, 1);
  const session = snapshot.sessions[0];
  assert.equal(session.context.uiZoom, 1.25);
  assert.equal(session.context.itemCount, 453);
  assert.equal(session.scrollEvents, 3);
  assert.equal(session.slowFrames32Ms, 2);
  assert.equal(session.slowFrames50Ms, 2);
  assert.equal(session.slowFrames100Ms, 1);
  assert.equal(session.maxFrameGapMs, 113);
  assert.equal(session.samples.some((sample) => sample.deltaScrollPx === 144 && sample.velocityPxPerSecond === 1800), true);
  assert.equal(session.maxLongTaskDurationMs, 180);
  assert.equal(session.longTasks.length, 2);
  assert.equal(session.samples.some((sample) => sample.virtualStartIndex === 12), true);
  assert.equal(session.frameGapHistogram.from50To100Ms, 1);
  assert.equal(session.frameGapHistogram.from100To250Ms, 1);
});

test("keeps a bounded recent history and drops old samples from long scroll bursts", () => {
  clearLibraryScrollDiagnostics();
  startLibraryScrollCapture(context, 1000, 1000);
  for (let i = 1; i <= 7000; i++) {
    recordLibraryScrollFrame(1000 + i * 16, {
      scrollTopPx: i * 2, virtualStartIndex: Math.floor(i / 30) * 6,
      virtualEndIndex: Math.floor(i / 30) * 6 + 72,
      renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
    });
  }
  finishLibraryScrollCapture(120_000);
  let snapshot = getLibraryScrollDiagnosticsSnapshot();
  assert.equal(snapshot.sessions[0].samples.length, 480);
  assert.ok(snapshot.sessions[0].droppedSampleCount > 0);

  for (let i = 0; i < 30; i++) {
    startLibraryScrollCapture(context, 200_000 + i * 1000, 200_000 + i * 1000);
    recordLibraryScrollFrame(200_016 + i * 1000, {
      scrollTopPx: 10, virtualStartIndex: 0, virtualEndIndex: 72,
      renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
    });
    finishLibraryScrollCapture(200_100 + i * 1000);
  }
  snapshot = getLibraryScrollDiagnosticsSnapshot();
  assert.equal(snapshot.sessions.length, 24);
});

test("exports only aggregate layout and scroll telemetry, never media identity", () => {
  clearLibraryScrollDiagnostics();
  startLibraryScrollCapture(context, 1000, 1000);
  recordLibraryScrollFrame(1016, {
    scrollTopPx: 10, virtualStartIndex: 0, virtualEndIndex: 72,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  finishLibraryScrollCapture(1100);
  const report = JSON.parse(buildLibraryScrollDiagnosticsReport("2026-12-26T00:00:00.000Z"));
  assert.equal(report.schemaVersion, 3);
  assert.equal(report.reportType, "moku.library-scroll-diagnostics");
  assert.equal(report.capturePolicy.identifiersAndMediaContentIncluded, false);
  assert.equal(report.sessions[0].context.tabKind, "library");
  assert.equal(report.sessions[0].context.itemCount, 453);
  assert.equal(report.sessions[0].context.platformScaleFactor, 1.25);
  const serialized = JSON.stringify(report);
  for (const forbidden of ["title", "mediaId", "chapterId", "sourceId", "https://", "private-title"]) {
    assert.equal(serialized.includes(forbidden), false, `report unexpectedly contains ${forbidden}`);
  }
});

test("clear removes completed and active sessions", () => {
  clearLibraryScrollDiagnostics();
  startLibraryScrollCapture(context, 1000, 1000);
  recordLibraryScrollFrame(1016, {
    scrollTopPx: 10, virtualStartIndex: 0, virtualEndIndex: 72,
    renderedItemCount: 72, viewportHeightPx: 820, scrollHeightPx: 18400,
  });
  finishLibraryScrollCapture(1100);
  assert.equal(getLibraryScrollDiagnosticsSnapshot().sessions.length, 1);
  clearLibraryScrollDiagnostics();
  assert.equal(getLibraryScrollDiagnosticsSnapshot().sessions.length, 0);
  assert.equal(getLibraryScrollDiagnosticsSnapshot().activeSessionCount, 0);
});


test("captures bounded URL-free image load and resource timing metrics", () => {
  clearLibraryScrollDiagnostics();
  const id = startLibraryScrollCapture(context, 1000, 1000);
  recordLibraryScrollImageResult(id, true, {
    durationMs: 180,
    timeToFirstByteMs: 65,
    transferDurationMs: 115,
    transferSizeBytes: 12_400,
    encodedBodySizeBytes: 12_000,
    decodedBodySizeBytes: 12_000,
    responseStatus: 200,
  }, 1050);
  recordLibraryScrollImageResult(id, false, null, 1060);
  recordLibraryScrollImageResult(id, true, {
    durationMs: 24,
    timeToFirstByteMs: 0,
    transferDurationMs: 0,
    transferSizeBytes: 0,
    encodedBodySizeBytes: 9_000,
    decodedBodySizeBytes: 9_000,
    responseStatus: 200,
  }, 1070);
  finishLibraryScrollCapture(1100, 1100);

  const session = getLibraryScrollDiagnosticsSnapshot().sessions[0];
  assert.equal(session.imageLoadCount, 2);
  assert.equal(session.imageErrorCount, 1);
  assert.equal(session.imageWithoutResourceTimingCount, 1);
  assert.equal(session.imageHttpErrorCount, 0);
  assert.equal(session.imageTransferSizeBytes, 12_400);
  assert.equal(session.imageEncodedBodySizeBytes, 21_000);
  assert.equal(session.maxImageResourceDurationMs, 180);
  assert.equal(session.imageTimingSamples.length, 2);

  const report = buildLibraryScrollDiagnosticsReport();
  for (const forbidden of ["https://", "token=", "private-title", "mediaId", "sourceId"]) {
    assert.equal(report.includes(forbidden), false, `report unexpectedly contains ${forbidden}`);
  }
});

test("late image events enrich only their recent completed scroll session", () => {
  clearLibraryScrollDiagnostics();
  const id = startLibraryScrollCapture(context, 1000, 1000);
  finishLibraryScrollCapture(1100, 1100);
  recordLibraryScrollImageResult(id, true, null, 2500);
  assert.equal(getLibraryScrollDiagnosticsSnapshot().sessions[0].imageLoadCount, 1);

  recordLibraryScrollImageResult(id, true, null, 6101);
  assert.equal(getLibraryScrollDiagnosticsSnapshot().sessions[0].imageLoadCount, 1);
});

test("attributes delayed image events to the session where the resource request began", () => {
  clearLibraryScrollDiagnostics();
  const firstId = startLibraryScrollCapture(context, 1000, 1000);
  finishLibraryScrollCapture(1100, 1100);
  const secondId = startLibraryScrollCapture(context, 1300, 1300);

  const timing = {
    durationMs: 700,
    timeToFirstByteMs: 120,
    transferDurationMs: 580,
    transferSizeBytes: 7000,
    encodedBodySizeBytes: 6800,
    decodedBodySizeBytes: 6800,
    responseStatus: 200,
    resourceStartTimeMs: 1050,
  };
  recordLibraryScrollImageResult(secondId, true, timing, 1600);
  finishLibraryScrollCapture(1650, 1650);

  let sessions = getLibraryScrollDiagnosticsSnapshot().sessions;
  assert.equal(sessions.find((session) => session.id === firstId)?.imageLoadCount, 1);
  assert.equal(sessions.find((session) => session.id === secondId)?.imageLoadCount, 0);

  // An expired old request must not fall through and be counted in the new burst.
  recordLibraryScrollImageResult(secondId, true, timing, 6200);
  sessions = getLibraryScrollDiagnosticsSnapshot().sessions;
  assert.equal(sessions.find((session) => session.id === firstId)?.imageLoadCount, 1);
  assert.equal(sessions.find((session) => session.id === secondId)?.imageLoadCount, 0);

  const report = buildLibraryScrollDiagnosticsReport();
  assert.equal(report.includes("resourceStartTimeMs"), false);
  assert.equal(report.includes("1050"), false);
});

test("bounds retained image timing samples without losing aggregate totals", () => {
  clearLibraryScrollDiagnostics();
  const id = startLibraryScrollCapture(context, 1000, 1000);
  const timing = {
    durationMs: 10,
    timeToFirstByteMs: 2,
    transferDurationMs: 8,
    transferSizeBytes: 100,
    encodedBodySizeBytes: 80,
    decodedBodySizeBytes: 80,
    responseStatus: 200,
  };
  for (let i = 0; i < 130; i++) {
    recordLibraryScrollImageResult(id, true, timing, 1001 + i);
  }
  finishLibraryScrollCapture(1200, 1200);
  const session = getLibraryScrollDiagnosticsSnapshot().sessions[0];
  assert.equal(session.imageLoadCount, 130);
  assert.equal(session.imageTimingSamples.length, 120);
  assert.equal(session.droppedImageTimingSampleCount, 10);
  assert.equal(session.imageTransferSizeBytes, 13_000);
});


test("retains an unknown native scale factor as null rather than treating it as 100%", () => {
  clearLibraryScrollDiagnostics();
  startLibraryScrollCapture({ ...context, platformScaleFactor: null }, 1000, 1000);
  finishLibraryScrollCapture(1100);

  const report = JSON.parse(buildLibraryScrollDiagnosticsReport());
  assert.equal(report.schemaVersion, 3);
  assert.equal(report.sessions[0].context.platformScaleFactor, null);
});
