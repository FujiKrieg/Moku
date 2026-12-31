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
