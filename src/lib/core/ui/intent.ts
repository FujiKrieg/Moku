import type { Attachment } from "svelte/attachments"

// Start low-cost work when the pointer rests, keyboard focus arrives, or an item is pressed.
export function onIntent(run: () => void, delay = 120): Attachment<HTMLElement> {
  return (element) => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const stop = () => {
      if (timer !== undefined) clearTimeout(timer)
      timer = undefined
    }
    const start = () => {
      stop()
      timer = setTimeout(() => {
        timer = undefined
        run()
      }, delay)
    }
    const now = () => {
      stop()
      run()
    }
    element.addEventListener("pointerenter", start)
    element.addEventListener("pointerleave", stop)
    element.addEventListener("pointerdown", now)
    element.addEventListener("focus", start)
    return () => {
      stop()
      element.removeEventListener("pointerenter", start)
      element.removeEventListener("pointerleave", stop)
      element.removeEventListener("pointerdown", now)
      element.removeEventListener("focus", start)
    }
  }
}
