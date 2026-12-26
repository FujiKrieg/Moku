import { mapWithConcurrency } from "#lib/core/cover/mapWithConcurrency.ts";

const THUMB_SIZE  = 16
const DUPE_THRESH = 0.12
const hashCache   = new Map<string, Uint8ClampedArray>()

function toGray(data: Uint8ClampedArray, pixels: number): Uint8ClampedArray {
  const gray = new Uint8ClampedArray(pixels)
  for (let i = 0; i < pixels; i++) {
    const o = i * 4
    gray[i] = (data[o] * 299 + data[o + 1] * 587 + data[o + 2] * 114) / 1000
  }
  return gray
}

function loadThumb(url: string, signal?: AbortSignal): Promise<Uint8ClampedArray> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    let settled = false

    const cleanup = () => {
      signal?.removeEventListener("abort", abort)
      img.onload = null
      img.onerror = null
    }
    const finish = (callback: () => void) => {
      if (settled) return
      settled = true
      cleanup()
      callback()
    }
    const abort = () => {
      img.removeAttribute("src")
      finish(() => {
        const error = new Error("Cover hash cancelled")
        error.name = "AbortError"
        reject(error)
      })
    }

    if (signal?.aborted) {
      abort()
      return
    }

    img.crossOrigin = "anonymous"
    signal?.addEventListener("abort", abort, { once: true })
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width = canvas.height = THUMB_SIZE
        const ctx = canvas.getContext("2d")
        if (!ctx) throw new Error("Could not create cover hash canvas")
        ctx.drawImage(img, 0, 0, THUMB_SIZE, THUMB_SIZE)
        const data = ctx.getImageData(0, 0, THUMB_SIZE, THUMB_SIZE).data
        finish(() => resolve(toGray(data, THUMB_SIZE * THUMB_SIZE)))
      } catch (error) {
        finish(() => reject(error))
      }
    }
    img.onerror = () => finish(() => reject(new Error("Could not load cover image")))
    img.src = url
  })
}

function similarity(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let diff = 0
  for (let i = 0; i < a.length; i++) diff += Math.abs(a[i] - b[i])
  return diff / (a.length * 255)
}

export async function getHash(url: string, signal?: AbortSignal): Promise<Uint8ClampedArray | null> {
  if (signal?.aborted) {
    const error = new Error("Cover hash cancelled")
    error.name = "AbortError"
    throw error
  }
  if (hashCache.has(url)) return hashCache.get(url)!
  try {
    const thumb = await loadThumb(url, signal)
    if (signal?.aborted) {
      const error = new Error("Cover hash cancelled")
      error.name = "AbortError"
      throw error
    }
    hashCache.set(url, thumb)
    return thumb
  } catch (error) {
    if (signal?.aborted) throw error
    return null
  }
}

export function areDuplicates(a: Uint8ClampedArray, b: Uint8ClampedArray): boolean {
  return similarity(a, b) <= DUPE_THRESH
}
