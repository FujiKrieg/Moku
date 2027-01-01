<script lang="ts">
  import { tick, untrack }     from "svelte";
  import { readerState }       from "#lib/state/mangaReader.svelte.ts";
  import { settingsState }     from "#lib/state/settings.svelte.ts";
  import { getCachedAspect, clearResolvedUrl, reloadPage } from "#lib/components/media/manga/lib/pageLoader.ts";
  import { revokeBlobUrl }     from "#lib/core/cache/imageCache.ts";
  import PanelSkeleton           from "#lib/components/media/manga/viewer/PanelSkeleton.svelte";
  import { t }                 from "#lib/i18n/index.svelte.ts";
  import { getStripLoadWindow, stripPageLoadPriority } from "#lib/components/media/manga/lib/stripLoadWindow.ts";
  import { ReaderTransitionEpoch } from "#lib/components/media/manga/lib/readerTransitionGuard.ts";
  import { findReadLineSlotIndex, READ_LINE_PCT, ScrollAnchorCoordinator, scrollAnchorDelta } from "#lib/components/media/manga/lib/scrollHandler.ts";
  import { medianPortraitAspect, shouldNormalizePortraitAspect } from "#lib/components/media/manga/lib/pageNormalization.ts";
  import { resolveWithRetry, PAGE_RETRY_DELAYS } from "#lib/components/media/manga/lib/pageRetry.ts";

  export interface StripPage {
    chapterId:   string;
    chapterName: string;
    localIndex:  number;
    url:         string;
    total:       number;
  }

  interface Props {
    containerEl:    HTMLDivElement | undefined;
    flatPages:      StripPage[];
    imgCls:         string;
    effectiveWidth: number | undefined;
    pageGap:        boolean;
    normalizePageSize: boolean;
    resolveUrl:     (url: string, priority?: number) => Promise<string>;
    barPosition:    "top" | "left" | "right";
  }

  const { containerEl, flatPages, imgCls, effectiveWidth, pageGap, normalizePageSize, resolveUrl, barPosition }: Props = $props();

  const stripSeekEpoch = new ReaderTransitionEpoch();
  const scrollAnchors = new ScrollAnchorCoordinator<HTMLElement>();
  let anchorRestoreRaf = 0;

  // Keyed by chapter and page so state survives older chapters leaving.
  const pageKey = (p: StripPage) => p.chapterId + ":" + p.localIndex;
  const indexOf = $derived(new Map(flatPages.map((p, i) => [pageKey(p), i])));

  // So eviction never reads a url from a changed strip.
  let _loaded = new Map<string, string>();
  // Per-key proxy: a page resolving re-renders only its own slot, not every slot in the strip.
  let resolved  = $state<Record<string, string>>({});
  // Pages that failed every retry show a retry button.
  let failed    = $state<Record<string, boolean>>({});
  const imgErrors = new Map<string, number>();
  let revokeQueue: string[] = [];

  let centerIdx   = $state(0);
  const aspectMap = new Map<string, number>();
  const normalizedByChapter = new Map<string, number>();

  let slotList: HTMLCollectionOf<HTMLElement> | null = null;
  let slotListFor: HTMLElement | null = null;
  function slotAt(idx: number): HTMLElement | undefined {
    if (!containerEl) return undefined;
    if (slotListFor !== containerEl) {
      slotList    = containerEl.getElementsByClassName("strip-slot") as HTMLCollectionOf<HTMLElement>;
      slotListFor = containerEl;
    }
    return slotList![idx];
  }

  // keyed by page url so eviction reaches the shared caches
  function scheduleRevoke(pageUrl: string) {
    if (!pageUrl) return;
    if (revokeQueue.push(pageUrl) > 1) return;
    requestAnimationFrame(() => {
      for (const url of revokeQueue.splice(0)) { clearResolvedUrl(url); revokeBlobUrl(url); }
    });
  }

  function loadPage(page: StripPage) {
    const key = pageKey(page);
    if (_loaded.has(key)) return;
    _loaded.set(key, page.url);
    const loaded = _loaded;
    const pageIndex = indexOf.get(key) ?? centerIdx;
    const priority = stripPageLoadPriority(pageIndex, centerIdx);
    const current = () => loaded === _loaded && _loaded.get(key) === page.url;
    let decodedAspect: number | null = null;

    // Resolve and decode before replacing the placeholder. This reserves the
    // real page height before it enters the document, preventing late image
    // layout changes from moving the reader to a different page.
    const resolveAndDecode = async (url: string, requestPriority?: number): Promise<string> => {
      const src = await resolveUrl(url, requestPriority);
      try {
        if (!src) throw new Error("Page image source is empty");
        const image = new Image();
        image.decoding = "async";
        image.src = src;
        if (typeof image.decode === "function") {
          await image.decode();
        } else {
          await new Promise<void>((resolve, reject) => {
            image.onload = () => resolve();
            image.onerror = () => reject(new Error("Page image could not be decoded"));
          });
        }
        if (image.naturalWidth <= 0 || image.naturalHeight <= 0) {
          throw new Error("Decoded page image has no dimensions");
        }
        decodedAspect = image.naturalWidth / image.naturalHeight;
        return src;
      } catch (error) {
        decodedAspect = null;
        clearResolvedUrl(url);
        revokeBlobUrl(url);
        throw error;
      }
    };

    resolveWithRetry(resolveAndDecode, page.url, priority, () => !current())
      .then(src => {
        if (!src) return;
        if (current()) {
          const index = indexOf.get(key);
          const cachedAspect = getCachedAspect(page.url);
          const previousAspect = aspectMap.get(key) ?? cachedAspect;
          const aspectChanged = decodedAspect !== null &&
            (previousAspect == null || Math.abs(previousAspect - decodedAspect) > 0.001);

          if (aspectChanged) captureAnchor();
          if (decodedAspect !== null) {
            aspectMap.set(key, decodedAspect);
            if (index !== undefined) slotAt(index)?.style.setProperty("--aspect", String(decodedAspect));
          }

          resolved[key] = src;
          void tick().then(() => restoreAnchor());
        } else scheduleRevoke(page.url);
      })
      .catch(() => { if (current()) failed[key] = true; });
  }

  function applyNormalizedPageSize(page: StripPage, targetAspect: number) {
    const key = pageKey(page);
    const idx = indexOf.get(key);
    const slot = idx === undefined ? undefined : slotAt(idx);
    const img = slot?.querySelector<HTMLImageElement>("img");
    const aspect = aspectMap.get(key);
    if (!slot || !img || aspect == null || !shouldNormalizePortraitAspect(aspect, targetAspect)) return;
    img.style.setProperty("height", `calc(var(--effective-width, 100vw) / ${targetAspect})`);
    img.style.setProperty("width", "auto");
    img.style.setProperty("max-width", "100%");
    img.style.setProperty("object-fit", "contain");
  }

  function maybeNormalizeChapter(chapterId: string, currentPage: StripPage) {
    if (!normalizePageSize || !chapterId) return;
    const target = normalizedByChapter.get(chapterId);
    if (target == null) {
      const ratios = flatPages
        .filter(page => page.chapterId === chapterId)
        .sort((a, b) => a.localIndex - b.localIndex)
        .slice(0, 9)
        .map(page => aspectMap.get(pageKey(page)))
        .filter((aspect): aspect is number => aspect != null);
      const detected = medianPortraitAspect(ratios);
      if (detected == null) return;
      normalizedByChapter.set(chapterId, detected);
      const anchor = slotAt(centerIdx);
      const apply = () => {
        for (const page of flatPages) {
          if (page.chapterId === chapterId) applyNormalizedPageSize(page, detected);
        }
      };
      if (anchor) void holdInPlace(anchor, apply);
      else apply();
      return;
    }
    applyNormalizedPageSize(currentPage, target);
  }

  function onImgError(page: StripPage) {
    const key = pageKey(page);
    const url = _loaded.get(key);
    if (url === undefined) return;
    const n = imgErrors.get(key) ?? 0;
    delete resolved[key];
    clearResolvedUrl(url);
    revokeBlobUrl(url);
    if (n >= PAGE_RETRY_DELAYS.length) { failed[key] = true; return; }
    imgErrors.set(key, n + 1);
    setTimeout(() => {
      if (_loaded.get(key) !== url) return;
      _loaded.delete(key);
      loadPage(page);
    }, PAGE_RETRY_DELAYS[n]);
  }

  function retryPage(page: StripPage) {
    const key = pageKey(page);
    const url = _loaded.get(key);
    delete failed[key];
    imgErrors.delete(key);
    if (url !== undefined) clearResolvedUrl(url);
    _loaded.delete(key);
    loadPage(page);
  }

  export function reloadAt(idx: number) {
    const page = flatPages[idx];
    if (!page) return;
    reloadPage(page.url);
    delete resolved[pageKey(page)];
    retryPage(page);
  }

  function unloadPage(key: string) {
    const url = _loaded.get(key);
    if (url === undefined) return;
    _loaded.delete(key);
    delete failed[key];
    imgErrors.delete(key);
    const idx = indexOf.get(key);
    const aspect = aspectMap.get(key);
    if (idx === undefined) {
      aspectMap.delete(key);
    } else if (aspect !== undefined) {
      const slot = slotAt(idx);
      slot?.style.setProperty("--aspect", String(aspect));
      const img = slot?.querySelector<HTMLImageElement>("img");
      img?.style.removeProperty("height");
      img?.style.removeProperty("width");
      img?.style.removeProperty("max-width");
      img?.style.removeProperty("object-fit");
    }
    if (resolved[key] !== undefined) {
      delete resolved[key];
      scheduleRevoke(url);
    }
  }

  let recalcTimer: ReturnType<typeof setTimeout> | null = null;

  // Touches only loaded pages, so cost stays flat as chapters append.
  function recalcWindow(center: number) {
    const window = getStripLoadWindow(center, flatPages.length);
    for (const key of [..._loaded.keys()]) {
      const i = indexOf.get(key);
      if (i === undefined || i < window.unloadStart || i > window.unloadEnd) unloadPage(key);
    }
    for (let i = window.loadStart; i <= window.loadEnd; i++) {
      const page = flatPages[i];
      if (page) loadPage(page);
    }
  }

  function scheduleRecalc(center: number) {
    if (recalcTimer) return;
    recalcTimer = setTimeout(() => { recalcTimer = null; recalcWindow(centerIdx); }, 50);
  }

  $effect(() => { const c = centerIdx; untrack(() => recalcWindow(c)); });
  $effect(() => { void flatPages.length; tick().then(() => recalcWindow(untrack(() => centerIdx))); });

  let lastChapterId = "";
  $effect(() => {
    let chapterId: string;
    try { chapterId = readerState.activeChapter?.id ?? ""; } catch { return; }
    if (chapterId === lastChapterId) return;
    lastChapterId = chapterId;
    untrack(() => {
      for (const [key, url] of _loaded) if (resolved[key] !== undefined) scheduleRevoke(url);
      _loaded   = new Map<string, string>();
      resolved  = {};
      failed    = {};
      imgErrors.clear();
      centerIdx = 0;
      aspectMap.clear();
      normalizedByChapter.clear();
      stripSeekEpoch.invalidate();
      cancelPendingAnchorRestore();
    });
  });

$effect(() => () => {
    if (recalcTimer) clearTimeout(recalcTimer);
    cancelPendingAnchorRestore();
  });


  export function notifyScrollCenter(idx: number) {
    centerIdx = idx;
    scheduleRecalc(idx);
  }

  export async function scrollToFlatIndex(idx: number) {
    const token = stripSeekEpoch.begin();
    const container = containerEl;
    if (!container || !flatPages.length) return;
    centerIdx = idx;
    recalcWindow(idx);
    await tick();
    if (!stripSeekEpoch.isCurrent(token) || !container.isConnected || container !== containerEl) return;
    const slot = slotAt(idx);
    if (slot && stripSeekEpoch.isCurrent(token)) slot.scrollIntoView({ block: "start", behavior: "instant" });
  }

  export function captureAnchor() {
    const container = containerEl;
    if (!container?.isConnected || autoScrollPaused || manualScrollActive || stripDragging || scrollAnchors.current()) return;

    if (slotListFor !== container) {
      slotList = container.getElementsByClassName("strip-slot") as HTMLCollectionOf<HTMLElement>;
      slotListFor = container;
    }
    const slots = slotList!;
    const count = Math.min(slots.length, flatPages.length);
    if (!count) return;

    // Use the same no-hysteresis page-selection rule as PageView so the
    // preserved anchor is exactly the page used for progress/chapter tracking.
    const readY = container.getBoundingClientRect().top + container.clientHeight * READ_LINE_PCT;
    const index = findReadLineSlotIndex(count, readY, i => {
      const bounds = slots[i].getBoundingClientRect();
      return { top: bounds.top, bottom: bounds.bottom };
    });
    if (index === null) return;

    const anchor = slots[index];
    scrollAnchors.capture(anchor, anchor.getBoundingClientRect().top, readY);
  }

  export function restoreAnchor() {
    if (!containerEl || anchorRestoreRaf || !scrollAnchors.current()) return;
    anchorRestoreRaf = requestAnimationFrame(() => {
      anchorRestoreRaf = 0;
      const anchor = scrollAnchors.take();
      const container = containerEl;
      if (!anchor || !container?.isConnected || !anchor.element.isConnected ||
          !container.contains(anchor.element)) return;

      const readY = container.getBoundingClientRect().top + container.clientHeight * READ_LINE_PCT;
      container.scrollTop += scrollAnchorDelta(anchor, anchor.element.getBoundingClientRect().top, readY);
    });
  }

  /** Manual navigation cancels any image-reflow correction still waiting for its frame. */
  export function cancelPendingAnchorRestore() {
    if (anchorRestoreRaf) cancelAnimationFrame(anchorRestoreRaf);
    anchorRestoreRaf = 0;
    scrollAnchors.clear();
  }

  export function cancelPendingStripSeek() {
    stripSeekEpoch.invalidate();
    cancelPendingAnchorRestore();
  }

  // Keeps anchor where it sits on screen across a strip change, a drag in progress included.
  export async function holdInPlace(anchor: Element, change: () => void) {
    const el = containerEl;
    if (!el) return;
    const top = anchor.getBoundingClientRect().top;
    const from = el.scrollTop;
    change();
    await tick();
    el.scrollTop += anchor.getBoundingClientRect().top - top;
    stripScrollStart += el.scrollTop - from;
  }

  let autoScrollPaused     = false;
  let manualScrollActive   = false;
  let autoScrollPauseTimer: ReturnType<typeof setTimeout> | null = null;

  export function pauseAutoScroll() {
    cancelPendingAnchorRestore();
    autoScrollPaused = true;
    if (autoScrollPauseTimer) clearTimeout(autoScrollPauseTimer);
    autoScrollPauseTimer = manualScrollActive
      ? null
      : setTimeout(() => { autoScrollPaused = false; }, 2500);
  }

  export function beginManualScroll() {
    manualScrollActive = true;
    pauseAutoScroll();
  }

  export function endManualScroll() {
    manualScrollActive = false;
    pauseAutoScroll();
  }

  $effect(() => {
    if (!settingsState.settings.autoScroll || !containerEl) return;
    let rafId: number;
    let remainder = 0;
    const tick = () => {
      if (!autoScrollPaused && containerEl) {
        remainder += (settingsState.settings.autoScrollSpeed ?? 5) * 0.5;
        const whole = Math.trunc(remainder);
        if (whole !== 0) {
          containerEl.scrollTop += whole;
          remainder -= whole;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });


  const HIDE_AFTER_MS = 5_000;

  $effect(() => {
    if (!containerEl) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const show = () => {
      containerEl.style.cursor = "";
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { if (containerEl) containerEl.style.cursor = "none"; }, HIDE_AFTER_MS);
    };
    show();
    let raf = 0;
    const onMove = () => { raf ||= requestAnimationFrame(() => { raf = 0; show(); }); };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      if (containerEl) containerEl.style.cursor = "";
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      if (timer) clearTimeout(timer);
    };
  });

  let midScrollActive       = $state(false);
  let midScrollOriginY      = $state(0);
  let midScrollCurrentY     = 0;
  let midScrollDisplayLevel = $state(0);
  let midScrollRaf: number | null = null;

  function startMidScroll(originY: number) {
    cancelPendingAnchorRestore();
    midScrollActive       = true;
    midScrollOriginY      = originY;
    midScrollDisplayLevel = 0;
    if (midScrollRaf) cancelAnimationFrame(midScrollRaf);
    const frame = () => {
      if (!midScrollActive || !containerEl) return;
      const dy     = midScrollCurrentY - midScrollOriginY;
      const excess = Math.max(0, Math.abs(dy) - 24);
      containerEl.scrollTop += Math.sign(dy) * excess * 0.12;
      midScrollDisplayLevel  = Math.sign(dy) * Math.min(5, Math.floor(excess / 30));
      midScrollRaf = requestAnimationFrame(frame);
    };
    midScrollRaf = requestAnimationFrame(frame);
  }

  export function stopMidScroll() {
    midScrollActive       = false;
    midScrollDisplayLevel = 0;
    if (midScrollRaf) { cancelAnimationFrame(midScrollRaf); midScrollRaf = null; }
  }


  let stripDragging    = false;
  let stripDragMoved   = false;
  let stripDragStartX  = 0;
  let stripDragStartY  = 0;
  let stripScrollStartX = 0;
  let stripScrollStart = 0;

  function setDragCursor(dragging: boolean) {
    if (containerEl) containerEl.style.cursor = dragging ? "grabbing" : "";
  }

  function startDrag(e: MouseEvent) {
    stripDragging    = true;
    stripDragMoved   = false;
    stripDragStartX  = e.clientX;
    stripDragStartY  = e.clientY;
    stripScrollStartX = containerEl?.scrollLeft ?? 0;
    stripScrollStart = containerEl?.scrollTop ?? 0;
    setDragCursor(true);
    pauseAutoScroll();
  }

  export function onPointerDown(e: PointerEvent) {
    if ((e.target as Element).closest(".bar")) return;
    stripDragging = true;
    stripDragMoved = false;
    stripDragStartX = e.clientX;
    stripDragStartY = e.clientY;
    stripScrollStartX = containerEl?.scrollLeft ?? 0;
    stripScrollStart = containerEl?.scrollTop ?? 0;
    setDragCursor(true);
    pauseAutoScroll();
  }

  function moveDrag(clientX: number, clientY: number) {
    if (!stripDragging) return;
    const dx = clientX - stripDragStartX;
    const dy = clientY - stripDragStartY;
    if (!stripDragMoved && Math.abs(dx) + Math.abs(dy) > 4) stripDragMoved = true;
    if (containerEl) {
      if (containerEl.scrollWidth > containerEl.clientWidth + 1) containerEl.scrollLeft = stripScrollStartX - dx;
      containerEl.scrollTop = stripScrollStart - dy;
    }
  }

  export function onPointerMove(e: PointerEvent) {
    moveDrag(e.clientX, e.clientY);
  }

  export function onPointerUp() {
    stripDragging = false;
    setDragCursor(false);
  }

  export function onMouseUp() {
    stripDragging = false;
    setDragCursor(false);
  }

  export function endDrag() {
    stripDragging = false;
    setDragCursor(false);
  }

  // Middle button toggles auto-scroll; left drags the strip.
  export function onMouseDown(e: MouseEvent) {
    e.preventDefault();
    if (e.button !== 1) return startDrag(e);
    if (midScrollActive) stopMidScroll();
    else { settingsState.settings.autoScroll = false; startMidScroll(e.clientY); }
  }

  export function onMouseMove(e: MouseEvent) {
    midScrollCurrentY = e.clientY;
    moveDrag(e.clientX, e.clientY);
  }

  export function consumeTap(): boolean {
    if (stripDragMoved) { stripDragMoved = false; return true; }
    return false;
  }

  export function onWheel(e: WheelEvent) {
    if (!e.ctrlKey) pauseAutoScroll();
  }
</script>

{#if midScrollActive}
  <div class="midscroll-bar" class:midscroll-bar-right={barPosition !== "right"} class:midscroll-bar-left={barPosition === "right"}>
    <div class="midscroll-segments">
      {#each [5,4,3,2,1] as n}
        <div class="midscroll-seg" class:midscroll-seg-lit={midScrollDisplayLevel < 0 && -midScrollDisplayLevel >= n}></div>
      {/each}
      <div class="midscroll-origin-dot"></div>
      {#each [1,2,3,4,5] as n}
        <div class="midscroll-seg" class:midscroll-seg-lit={midScrollDisplayLevel > 0 && midScrollDisplayLevel >= n}></div>
      {/each}
    </div>
    <button class="midscroll-stop" onclick={stopMidScroll} title={t("reader.midScrollStop")}>
      <svg width="8" height="8" viewBox="0 0 8 8"><rect x="0" y="0" width="8" height="8" rx="1" fill="currentColor"/></svg>
    </button>
  </div>
{/if}

{#each flatPages as page (pageKey(page))}
  {@const key = pageKey(page)}
  {@const src = resolved[key]}
  <div class="strip-slot" data-local-page={page.localIndex + 1} data-chapter={page.chapterId} style={getCachedAspect(page.url) != null ? `--aspect:${getCachedAspect(page.url)}` : undefined}>
    {#if src}
      <img
        {src}
        alt={t("reader.stripPageAlt", { chapter: page.chapterName, page: page.localIndex + 1 })}
        data-local-page={page.localIndex + 1}
        data-chapter={page.chapterId}
        data-total={page.total}
        class="{imgCls}{pageGap ? ' strip-gap' : ''}"
        loading="lazy"
        decoding="async"
        draggable="false"
        onload={(e) => {
          const img  = e.currentTarget as HTMLImageElement;
          const slot = img.closest<HTMLElement>(".strip-slot");
          if (!slot || !img.naturalWidth || !img.naturalHeight || !indexOf.has(key)) return;

          const aspect = img.naturalWidth / img.naturalHeight;
          const previousAspect = aspectMap.get(key);
          const needsAnchor = normalizePageSize ||
            previousAspect == null || Math.abs(previousAspect - aspect) > 0.001;
          if (needsAnchor) captureAnchor();

          slot.style.setProperty("--aspect", String(aspect));
          aspectMap.set(key, aspect);
          maybeNormalizeChapter(page.chapterId, page);

          if (needsAnchor) void tick().then(() => restoreAnchor());
        }}
        onerror={() => onImgError(page)}
      />
    {:else if failed[key]}
      <button class="strip-placeholder strip-failed" onclick={(e) => { e.stopPropagation(); retryPage(page); }}>
        {t("reader.pageFailed")}
      </button>
    {:else}
      <div class="strip-placeholder" aria-hidden="true"><PanelSkeleton /></div>
    {/if}
  </div>
{/each}
<div style="height:1px;flex-shrink:0"></div>

<style>
  .strip-slot {
    width: max-content;
    min-width: 100%;
    align-self: flex-start;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .strip-failed {
    align-items: center; justify-content: center; padding: 16px; border: 1px dashed var(--border-strong, currentColor);
    background: transparent; color: var(--text-muted, inherit); font-size: var(--text-sm); cursor: pointer; text-align: center;
  }

  .strip-placeholder {
    width: var(--effective-width, 100%);
    max-width: var(--effective-width, 100%);
    zoom: var(--reader-zoom, 1);
    aspect-ratio: var(--aspect, 0.667);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: stretch;
    /* Width and aspect-ratio set the size, so offscreen placeholders can skip rendering. */
    content-visibility: auto;
  }


  .midscroll-bar {
    position: fixed; top: 50%; transform: translateY(-50%);
    z-index: var(--z-reader-overlay); display: flex; flex-direction: column; align-items: center;
    gap: 8px; padding: 10px 6px;
    background: color-mix(in srgb, var(--bg-raised) 92%, transparent);
    border: 1px solid var(--edge-base); border-radius: 10px;
    box-shadow: 0 4px 16px rgba(0,0,0,0.45);
    pointer-events: auto; backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
  }
  .midscroll-bar-right { right: 8px; }
  .midscroll-bar-left  { left: 8px; }

  .midscroll-segments   { display: flex; flex-direction: column; align-items: center; gap: 3px; }
  .midscroll-origin-dot { width: 6px; height: 6px; border-radius: 50%; border: 1.5px solid var(--accent-fg); opacity: 0.6; flex-shrink: 0; margin: 2px 0; }
  .midscroll-seg        { width: 4px; height: 14px; border-radius: 2px; background: var(--border-strong); transition: background var(--t-fast); flex-shrink: 0; }
  .midscroll-seg-lit    { background: var(--accent-fg); }
  .midscroll-stop       { width: 20px; height: 20px; display: flex; align-items: center; justify-content: center; border-radius: var(--radius-sm); border: 1px solid var(--edge-dim); background: none; color: var(--text-faint); cursor: pointer; transition: color var(--t-fast), background var(--t-fast), border-color var(--t-fast); flex-shrink: 0; }
  .midscroll-stop:hover { color: var(--text-primary); background: var(--bg-overlay); border-color: var(--edge-strong); }
</style>