// The widths Tsunagu resizes covers to. Snapping limits the number of cached variants.
export const COVER_WIDTHS = [128, 256, 384, 512, 768] as const

// Smallest cover width that fills the on-screen CSS size at this scale, or null for full size.
export function coverWidth(cssWidth: number, scale: number): number | null {
  if (!(cssWidth > 0)) return null
  const pixels = Math.ceil(cssWidth * (scale > 0 ? scale : 1))
  return COVER_WIDTHS.find((width) => width >= pixels) ?? null
}

// Only local Tsunagu image proxies support resizing; external image URLs are unchanged.
export function withCoverWidth(url: string, width: number | null): string {
  if (width == null || !/\\/proxy\\/(?:cover|img)\\//.test(url)) return url
  const hash = url.indexOf('#')
  const [head, tail] = hash < 0 ? [url, ''] : [url.slice(0, hash), url.slice(hash)]
  return `${head}${head.includes('?') ? '&' : '?'}w=${width}${tail}`
}
