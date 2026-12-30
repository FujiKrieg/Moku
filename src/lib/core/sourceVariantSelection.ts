import type { MediaSource } from "#lib/server-adapters/types.ts";
import { canonicalLang } from "#lib/core/lang.ts";

/**
 * Selects the source row represented by a series route.
 *
 * Explicit @variant routes always win. For a legacy/base route, prefer the
 * installed route language on browse/preview pages, or the active attached
 * source when the route came from a library media ID.
 */
export function selectMediaSourceVariant(
  sources: readonly MediaSource[] | null | undefined,
  extensionId: string,
  externalId: string,
  language: string,
  preferActive = false,
): MediaSource | null {
  const at = extensionId.indexOf("@");
  const base = at < 0 ? extensionId : extensionId.slice(0, at);
  const variant = at < 0 ? null : extensionId.slice(at + 1) || null;
  const matching = (sources ?? []).filter((source) =>
    source.kind === "extension"
    && source.extensionId === base
    && source.externalId === externalId
  );

  if (variant) return matching.find((source) => source.sourceId === variant) ?? null;

  const languageMatch = matching.find((source) =>
    canonicalLang(source.extensionLang ?? "") === canonicalLang(language)
  );
  const active = matching.find((source) => source.active);
  return preferActive
    ? active ?? languageMatch ?? matching[0] ?? null
    : languageMatch ?? active ?? matching[0] ?? null;
}



/**
 * Resolves a library route to the exact source variant already attached to that
 * media row. Explicit @sourceId routes are immutable. A legacy base route is
 * qualified only by the active source or by one unambiguous source row.
 * Global language preferences and the extension's preferred language never
 * replace a saved library source.
 */
export function routeForSavedLibrarySource(
  sources: readonly MediaSource[] | null | undefined,
  extensionId: string,
  externalId: string,
): string | null {
  // An explicit variant is already an exact source identity.
  if (extensionId.includes("@")) return extensionId;
  if (!sources) return null;

  const matching = sources.filter((source) =>
    source.kind === "extension"
    && source.extensionId === extensionId
    && source.externalId === externalId
  );
  const active = matching.filter((source) => source.active);
  // A library route with several source rows is only resolvable when the
  // persisted media row names exactly one active owner. Never use the APK's
  // preferred language or the first row to break an ownership ambiguity.
  const selected = active.length === 1
    ? active[0]
    : active.length === 0 && matching.length === 1
      ? matching[0]
      : null;
  if (!selected) return null;
  const sourceId = selected.sourceId?.trim();
  return sourceId && sourceId !== "0"
    ? extensionId + "@" + sourceId
    : extensionId;
}

type SourcePresentationMetadata = Pick<MediaSource, "title" | "description" | "status" | "author" | "artist">;

function nonBlank(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

/**
 * A title can be shared by several source variants, but each variant may
 * provide its own presentation metadata. Keep identity/library fields from
 * the title model and overlay only fields explicitly supplied by the selected
 * source. Empty listing fields never erase useful title-level metadata.
 */
export function applySelectedSourcePresentation<T extends {
  title: string;
  description?: string | null;
  status?: string | null;
  author?: string | null;
  artist?: string | null;
}>(
  media: T,
  source: SourcePresentationMetadata | null | undefined,
): T {
  if (!source) return media;

  return {
    ...media,
    title: nonBlank(source.title) ?? media.title,
    description: nonBlank(source.description) ?? media.description,
    status: nonBlank(source.status) ?? media.status,
    author: nonBlank(source.author) ?? media.author,
    artist: nonBlank(source.artist) ?? media.artist,
  };
}

/**
 * The reader may be opened from Home/Recent on a chapter whose source is not
 * the title's currently active source. Mark the exact persisted chapter owner
 * active only in the reader's in-memory media snapshot so its source label and
 * presentation match the chapter being read; this does not persist a source
 * preference or change the Library's active variant.
 */
export function activateReaderSourceVariant<T extends { sources?: MediaSource[] | null }>(
  media: T,
  mediaSourceId: string | null | undefined,
): T {
  const sources = media.sources ?? [];
  if (!mediaSourceId || !sources.some((source) => source.id === mediaSourceId)) return media;
  return {
    ...media,
    sources: sources.map((source) => ({ ...source, active: source.id === mediaSourceId })),
  };
}
