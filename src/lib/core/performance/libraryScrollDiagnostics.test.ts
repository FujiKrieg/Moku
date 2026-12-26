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
  assert.equal(report.schemaVersion, 1);
  assert.equal(report.reportType, "moku.library-scroll-diagnostics");
  assert.equal(report.capturePolicy.identifiersAndMediaContentIncluded, false);
  assert.equal(report.sessions[0].context.tabKind, "library");
  assert.equal(report.sessions[0].context.itemCount, 453);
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
