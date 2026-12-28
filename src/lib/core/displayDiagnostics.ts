export interface DisplayDiagnosticMetrics {
  platformScaleFactor?: number | null;
  devicePixelRatio?: number | null;
  uiZoom?: number | null;
  screenWidthCssPx?: number | null;
  screenHeightCssPx?: number | null;
  screenAvailableWidthCssPx?: number | null;
  screenAvailableHeightCssPx?: number | null;
  windowInnerWidthCssPx?: number | null;
  windowInnerHeightCssPx?: number | null;
  windowOuterWidthCssPx?: number | null;
  windowOuterHeightCssPx?: number | null;
  documentWidthCssPx?: number | null;
  documentHeightCssPx?: number | null;
  visualViewportWidthCssPx?: number | null;
  visualViewportHeightCssPx?: number | null;
  visualViewportScale?: number | null;
}

function finitePositive(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

function formatNumber(value: number | null | undefined): string {
  const finite = finitePositive(value);
  return finite === null ? "-" : String(Math.round(finite * 1000) / 1000);
}

function formatDimension(width: number | null | undefined, height: number | null | undefined): string {
  const w = finitePositive(width);
  const h = finitePositive(height);
  return w === null || h === null ? "-" : `${Math.round(w)}x${Math.round(h)}`;
}

/** Keeps native OS scaling, WebView DPR and Moku zoom separate. */
export function formatDisplayDiagnostics(input: DisplayDiagnosticMetrics): string {
  const scale = finitePositive(input.platformScaleFactor);
  const scaleLabel = scale === null ? "-" : `${formatNumber(scale)}(${Math.round(scale * 100)}%)`;
  const screen = formatDimension(input.screenWidthCssPx, input.screenHeightCssPx);
  const physicalEstimate = scale === null || screen === "-"
    ? "-"
    : formatDimension(
        finitePositive(input.screenWidthCssPx)! * scale,
        finitePositive(input.screenHeightCssPx)! * scale,
      );

  return [
    "display_context{",
    `platform_scale_factor=${scaleLabel}`,
    `device_pixel_ratio=${formatNumber(input.devicePixelRatio)}`,
    `moku_ui_zoom=${formatNumber(input.uiZoom)}`,
    `screen_css=${screen}`,
    `screen_physical_est=${physicalEstimate}`,
    `screen_available_css=${formatDimension(input.screenAvailableWidthCssPx, input.screenAvailableHeightCssPx)}`,
    `window_inner_css=${formatDimension(input.windowInnerWidthCssPx, input.windowInnerHeightCssPx)}`,
    `window_outer_css=${formatDimension(input.windowOuterWidthCssPx, input.windowOuterHeightCssPx)}`,
    `document_css=${formatDimension(input.documentWidthCssPx, input.documentHeightCssPx)}`,
    `visual_viewport_css=${formatDimension(input.visualViewportWidthCssPx, input.visualViewportHeightCssPx)}`,
    `visual_viewport_scale=${formatNumber(input.visualViewportScale)}`,
    "}",
  ].join(" ");
}

/** Read the current native monitor scale without treating WebView DPR as OS DPI. */
export async function readPlatformScaleFactor(): Promise<number | null> {
  try {
    const { invoke, isTauri } = await import("@tauri-apps/api/core");
    if (!isTauri()) return null;
    const scale = await invoke<number>("get_platform_ui_scale");
    return finitePositive(scale);
  } catch {
    return null;
  }
}
