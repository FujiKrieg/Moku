<script lang="ts">
  import { page }        from "$app/state";
  import { goto }        from "$app/navigation";
  import { readerState } from "#lib/state/mangaReader.svelte.ts";
  import { seriesState, resolveMediaId, loadSeriesMetadata }  from "#lib/state/series.svelte.ts";
  import { tsunagu } from "#lib/server-adapters/tsunagu/index.ts";
  import { chapterSourceRequestForStoredChapter } from "#lib/core/chapterSourceSelection.ts";
  import { activateReaderSourceVariant, applySelectedSourcePresentation } from "#lib/core/sourceVariantSelection.ts";
  import MediaViewer     from "#lib/components/media/MediaViewer.svelte";
  import { t }           from "#lib/i18n/index.svelte.ts";
  import { isChapterSwitch } from "#lib/components/media/manga/lib/chapterStartPolicy.ts";

  const mediaId   = $derived(page.params.mediaId);
  const chapterId = $derived(page.params.chapterId);

  let booted = $state(false);
  let error  = $state<string | null>(null);

  $effect(() => {
    const mId = mediaId;
    const cId = chapterId;
    if (!mId || !cId) { error = "Invalid route params"; return; }
    if (isChapterSwitch(readerState.activeChapter?.id, cId)) {
      readerState.markChapterStartAtFirstPage(cId);
    }

    const alreadyLoaded =
      readerState.activeChapter?.id      === cId &&
      readerState.activeManga?.id        === mId &&
      readerState.activeManga?.contentType != null &&
      readerState.activeChapterList.some(chapter => chapter.id === cId);

    if (alreadyLoaded) { booted = true; return; }

    let cancelled = false;

    (async () => {
      try {
        const realId = await resolveMediaId(mId);
        if (cancelled) return;
        if (realId !== mId) {
          goto(`/media/${encodeURIComponent(realId)}/${encodeURIComponent(cId)}`, { replaceState: true });
          return;
        }

        let manga = await loadSeriesMetadata({ id: realId });
        if (cancelled) return;

        // Resolve this chapter independently of the active source. Home, Recent,
        // bookmarks and history can point at a persisted chapter from any variant.
        const storedChapter = await tsunagu.chapter(cId);
        if (cancelled) return;
        if (!storedChapter || storedChapter.mediaId !== realId) {
          throw new Error(`Chapter ${cId} was not found for media ${realId}`);
        }

        const sourceMetadata = manga.sources?.find(source => source.id === storedChapter.sourceId);
        if (sourceMetadata) {
          manga = applySelectedSourcePresentation(manga, sourceMetadata);
          manga = activateReaderSourceVariant(manga, storedChapter.sourceId);
        }
        const sourceRequest = chapterSourceRequestForStoredChapter(storedChapter, manga.sources ?? []);
        if (!sourceRequest) {
          throw new Error("This Tsunagu server does not expose the chapter's exact stored source identity. Refusing to open another source variant.");
        }

        await seriesState.loadChapters(realId, false, "never", undefined, [sourceRequest]);
        if (cancelled) return;
        const chapterError = seriesState.chapterError(realId);
        if (chapterError) throw new Error(chapterError);
        const chapter = seriesState.chaptersFor(realId).find(c => c.id === cId);
        if (!chapter) {
          throw new Error(`Chapter ${cId} is not available in its persisted source inventory`);
        }

        seriesState.activeManga   = manga;
        readerState.activeChapter = chapter;
        booted = true;
      } catch (e) {
        if (!cancelled) {
          readerState.clearChapterStartAtFirstPage(cId);
          error = e instanceof Error ? e.message : String(e);
        }
      }
    })();

    return () => {
      cancelled = true;
      if (page.params.chapterId !== cId) readerState.clearChapterStartAtFirstPage(cId);
    };
  });
</script>

{#if error}
  <div class="error">
    <p>{error}</p>
    <button onclick={() => history.back()}>{t("series.route.goBack")}</button>
  </div>
{:else if booted}
  <MediaViewer />
{:else}
  <div class="spinner" aria-label={t("common.loading")}></div>
{/if}

<style>
  .error {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    background: #000;
    color: #fff;
    font-family: sans-serif;
  }

  .error button {
    padding: 0.5rem 1.25rem;
    border-radius: 6px;
    border: 1px solid #555;
    background: transparent;
    color: #fff;
    cursor: pointer;
  }

  .spinner {
    position: fixed;
    inset: 0;
    background: #000;
  }
</style>
