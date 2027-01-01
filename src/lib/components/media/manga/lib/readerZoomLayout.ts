import type { FitMode } from "#lib/types/settings.ts";

/**
 * Resolves the vertical size of a paged Double spread.
 * Width may overflow vertically and Height may overflow horizontally; Screen/Fill
 * constrain both axes. Original is a fork-specific per-page native-size layout.
 */
export function resolveDoubleSpreadFit(
  fitMode: FitMode,
  effectiveWidth: number | undefined,
  effectiveHeight: number | undefined,
  spreadAspect: number,
  spreadGap = 4,
): { height: number | undefined; uncapped: boolean } {
  const uncapped = fitMode === "width";
  if (
    !Number.isFinite(effectiveWidth) || !effectiveWidth ||
    !Number.isFinite(effectiveHeight) || !effectiveHeight ||
    !Number.isFinite(spreadAspect) || spreadAspect <= 0
  ) {
    return { height: undefined, uncapped };
  }

  const pagesWidth = Math.max(0, effectiveWidth - spreadGap);
  switch (fitMode) {
    case "width":
      return { height: pagesWidth / spreadAspect, uncapped: true };
    case "height":
      return { height: effectiveHeight, uncapped: false };
    case "original":
      return { height: undefined, uncapped: false };
    case "screen":
    case "fill":
      return { height: Math.min(effectiveHeight, pagesWidth / spreadAspect), uncapped: false };
  }
}

/**
 * CSS zoom scales layout before painting, while the pan remains a composited translation.
 * Divide by zoom so the final on-screen translation stays equal to the requested pan.
 */
export function zoomPanOffset(pan: number, zoom: number): number {
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  return pan / safeZoom;
}

export interface DrawnTransform {
  scale: number;
  x: number;
  y: number;
}

/**
 * The page renderer uses CSS zoom for reader zoom, while some transforms use
 * transform: scale(). Convert both into the same drawn-coordinate space before
 * computing the available pan range.
 */
export function includeCssZoom(
  transform: DrawnTransform,
  cssZoom: string | number,
): DrawnTransform {
  const parsed = typeof cssZoom === "number" ? cssZoom : Number.parseFloat(cssZoom);
  const factor = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  return {
    scale: transform.scale * factor,
    x: transform.x * factor,
    y: transform.y * factor,
  };
}
