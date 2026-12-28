import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDisplayDiagnostics } from "./displayDiagnostics.ts";

test("keeps platform scaling, WebView DPR and Moku UI zoom separate", () => {
  const report = formatDisplayDiagnostics({
    platformScaleFactor: 1.25,
    devicePixelRatio: 1,
    uiZoom: 1.25,
    screenWidthCssPx: 2048,
    screenHeightCssPx: 1152,
    screenAvailableWidthCssPx: 2048,
    screenAvailableHeightCssPx: 1100,
    windowInnerWidthCssPx: 1920,
    windowInnerHeightCssPx: 1000,
    windowOuterWidthCssPx: 1936,
    windowOuterHeightCssPx: 1039,
    documentWidthCssPx: 1920,
    documentHeightCssPx: 1000,
    visualViewportWidthCssPx: 1920,
    visualViewportHeightCssPx: 1000,
    visualViewportScale: 1,
  });

  assert.ok(report.includes("platform_scale_factor=1.25(125%)"));
  assert.ok(report.includes("device_pixel_ratio=1"));
  assert.ok(report.includes("moku_ui_zoom=1.25"));
  assert.ok(report.includes("screen_css=2048x1152"));
  assert.ok(report.includes("screen_physical_est=2560x1440"));
  assert.ok(report.includes("window_inner_css=1920x1000"));
  assert.ok(report.includes("visual_viewport_scale=1"));
});

test("does not invent an OS scale or physical estimate when unavailable", () => {
  const report = formatDisplayDiagnostics({
    platformScaleFactor: null,
    devicePixelRatio: 1,
    uiZoom: null,
    screenWidthCssPx: 2560,
    screenHeightCssPx: 1440,
  });

  assert.ok(report.includes("platform_scale_factor=-"));
  assert.ok(report.includes("screen_physical_est=-"));
  assert.ok(report.includes("device_pixel_ratio=1"));
  assert.ok(report.includes("moku_ui_zoom=-"));
});

test("rejects non-finite and non-positive display measurements", () => {
  const report = formatDisplayDiagnostics({
    platformScaleFactor: Number.NaN,
    devicePixelRatio: Number.POSITIVE_INFINITY,
    uiZoom: -1,
    screenWidthCssPx: -10,
    screenHeightCssPx: 1080,
  });

  assert.ok(report.includes("platform_scale_factor=-"));
  assert.ok(report.includes("device_pixel_ratio=-"));
  assert.ok(report.includes("moku_ui_zoom=-"));
  assert.ok(report.includes("screen_css=-"));
});
