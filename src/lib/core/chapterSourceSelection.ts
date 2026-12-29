import type { Chapter, Extension, MediaSource } from "#lib/server-adapters/types.ts";
import { canonicalLang } from "#lib/core/lang.ts";

export interface ChapterSourceRequest {
  /** Exact Tsunagu MediaSource row. Null only for legacy server responses without source metadata. */
  mediaSourceId: string | null;
  /** Empty only for a local read addressed by its persisted MediaSource row ID. */
  extensionId: string;
  externalId: string;
  language: string;
  chaptersSyncedAt: string | null;
  available: boolean;
}

/**
 * Resolve the source label for the chapter currently shown by the reader.
 * Chapter.sourceId is the exact database MediaSource row ID. On older server
 * responses without that field, use the source-scoped request only when it
 * identifies one unambiguous row; never fall back to the active/preferred APK
 * variant when multiple languages are attached.
 */
export function selectReaderMediaSource(
  chapter: Pick<Chapter, "sourceId"> | null | undefined,
  sources: readonly MediaSource[] | null | undefined,
  requests: readonly ChapterSourceRequest[] = [],
): MediaSource | null {
  const rows = sources ?? [];
  const chapterSourceId = chapter?.sourceId?.trim();
  if (chapterSourceId) {
    return rows.find((source) => source.id === chapterSourceId) ?? null;
  }

  if (requests.length === 1) {
    const request = requests[0];
    if (request.mediaSourceId) {
      return rows.find((source) => source.id === request.mediaSourceId) ?? null;
    }
    const matching = rows.filter((source) =>
      source.kind === "extension"
      && source.externalId === request.externalId
      && canonicalLang(source.extensionLang ?? "unknown") === canonicalLang(request.language)
    );
    return matching.length === 1 ? matching[0] : null;
  }

  if (requests.length > 1) return null;
  return rows.length === 1 ? rows[0] : null;
}

/**
 * When a saved title has no usable extension route, keep persisted extension
 * chapters readable only when their owner is unambiguous: a single unavailable
 * active source, or one unavailable extension source total. Never choose a
 * language or row by global preference/order.
 */
export function selectPersistedSourceForLocalReading(
  sources: readonly MediaSource[] | null | undefined,
): MediaSource | null {
  const extensionSources = (sources ?? []).filter((source) => source.kind === "extension");
  const unavailable = (source: MediaSource) =>
    !source.extensionId || !source.available || !!source.extensionRemovedAt;
  const active = extensionSources.filter((source) => source.active);
  if (active.length === 1) return unavailable(active[0]) ? active[0] : null;
  if (active.length > 1) return null;
  return extensionSources.length === 1 && unavailable(extensionSources[0])
    ? extensionSources[0]
    : null;
}

/** Resolve a chapter to the exact persisted source row that owns it. */
export function chapterSourceRequestForStoredChapter(
  chapter: Pick<Chapter, "sourceId">,
  sources: readonly MediaSource[] = [],
): ChapterSourceRequest | null {
  // Chapter.sourceId is the exact Tsunagu MediaSource row ID, not the legacy
  // extension/Mihon source ID. It is sufficient for local, source-scoped reads.
  const mediaSourceId = chapter.sourceId?.trim();
  if (!mediaSourceId || !/^\d+$/.test(mediaSourceId) || Number(mediaSourceId) <= 0) return null;
  const source = sources.find((candidate) => candidate.id === mediaSourceId);
  return {
    mediaSourceId,
    extensionId: "",
    externalId: source?.externalId ?? "",
    language: canonicalLang(source?.extensionLang ?? "unknown"),
    chaptersSyncedAt: source?.chaptersSyncedAt ?? null,
    available: false,
  };
}
/** True only when the selected inventory contains a source that can be refreshed remotely. */
export function hasAvailableRemoteChapterSource(
  sources: readonly ChapterSourceRequest[] | null | undefined,
): boolean {
  return !!sources?.some((source) => source.available && source.extensionId.trim().length > 0);
}

export type InstalledLanguageVariant = Pick<Extension, "id" | "lang" | "packageName">;

function routeParts(extensionId: string): { base: string; variant: string | null } {
  const at = extensionId.indexOf("@");
  return at < 0 ? { base: extensionId, variant: null } : { base: extensionId.slice(0, at), variant: extensionId.slice(at + 1) || null };
}

function matchesSelectedSource(source: MediaSource, extensionId: string, externalId: string, language: string): boolean {
  if (source.kind !== "extension" || !source.extensionId || source.externalId !== externalId) return false;
  const route = routeParts(extensionId);
  return source.extensionId === route.base
    && (!route.variant || source.sourceId === route.variant)
    && canonicalLang(source.extensionLang) === canonicalLang(language);
}

function installedVariantsForSource(
  source: MediaSource | undefined,
  extensionId: string,
  installedVariants: readonly InstalledLanguageVariant[],
): InstalledLanguageVariant[] {
  if (!source?.packageName || routeParts(extensionId).variant || installedVariants.length === 0) return [];
  const base = routeParts(extensionId).base;
  return installedVariants.filter((variant) =>
    routeParts(variant.id).base === base && variant.packageName === source.packageName
  );
}

function uniqueInstalledVariant(
  source: MediaSource | undefined,
  extensionId: string,
  language: string,
  installedVariants: readonly InstalledLanguageVariant[],
): string | null {
  const candidates = installedVariantsForSource(source, extensionId, installedVariants)
    .filter((variant) => canonicalLang(variant.lang) === canonicalLang(language));
  return candidates.length === 1 ? candidates[0].id : null;
}

/**
 * The language returned for a saved source is part of that source's identity.
 * Global language preferences sort/discover sources; they must not silently
 * switch a legacy library entry to a different language when SourceID is absent.
 * In that case, keep the language recorded for the source (or its route fallback).
 */
export function resolveSelectedSourceLanguage(
  source: MediaSource | undefined,
  routeLanguage: string,
): string {
  const storedLanguage = source?.extensionLang?.trim();
  if (storedLanguage && storedLanguage.toLowerCase() !== "unknown") {
    return canonicalLang(storedLanguage);
  }
  const fallbackLanguage = routeLanguage.trim();
  return fallbackLanguage && fallbackLanguage.toLowerCase() !== "unknown"
    ? canonicalLang(fallbackLanguage)
    : "unknown";
}

function selectedRequest(
  sources: readonly MediaSource[],
  extensionId: string,
  externalId: string,
  language: string,
  installedVariants: readonly InstalledLanguageVariant[] = [],
): ChapterSourceRequest {
  const route = routeParts(extensionId);
  const matchingLanguageSource = sources.find((source) => matchesSelectedSource(source, extensionId, externalId, language));
  // A saved source imported without SourceID may still be the only source row
  // for this package/entry. Keep it as the cache timestamp/availability record
  // even when an explicit variant route supplies the exact language identity.
  const legacyCandidates = sources.filter((source) =>
    source.kind === "extension"
    && source.extensionId === route.base
    && source.externalId === externalId
    && (!source.sourceId || source.sourceId === "0")
  );
  const match = matchingLanguageSource ?? (legacyCandidates.length === 1 ? legacyCandidates[0] : undefined);
  let resolvedExtensionId = extensionId;
  let inferredLanguageVariant = false;
  if (route.variant) {
    resolvedExtensionId = extensionId;
    inferredLanguageVariant = !!match && (!match.sourceId || match.sourceId === "0");
  } else if (match?.sourceId && match.sourceId !== "0") {
    resolvedExtensionId = route.base + "@" + match.sourceId;
  } else if (match) {
    const matchingVariants = installedVariantsForSource(match, extensionId, installedVariants);
    const inferred = uniqueInstalledVariant(match, extensionId, language, installedVariants);
    if (inferred) {
      resolvedExtensionId = inferred;
      // The base ID may itself be the preferred language variant. It still needs
      // one refresh when this package registers multiple variants and the saved
      // source row has no variant identity.
      inferredLanguageVariant = matchingVariants.length > 1;
    } else {
      // Retain the persisted MediaSource for local reading, but never use a
      // base extension route when its exact language/runtime identity is unclear.
      resolvedExtensionId = "";
    }
  }
  return {
    mediaSourceId: match?.id ?? null,
    extensionId: resolvedExtensionId,
    externalId,
    language: canonicalLang(language),
    // A legacy row with no variant ID may contain the preferred language's chapters.
    // Force one exact-variant resolve/sync before displaying that inventory.
    chaptersSyncedAt: inferredLanguageVariant ? null : match?.chaptersSyncedAt ?? null,
    available: match?.available ?? true,
  };
}

function requestForSource(source: MediaSource, installedVariants: readonly InstalledLanguageVariant[] = []): ChapterSourceRequest | null {
  if (source.kind !== "extension" || !source.extensionId || !source.externalId) return null;
  const inferred = source.sourceId && source.sourceId !== "0"
    ? null
    : uniqueInstalledVariant(source, source.extensionId, source.extensionLang ?? "unknown", installedVariants);
  const variant = source.sourceId && source.sourceId !== "0"
    ? source.extensionId + "@" + source.sourceId
    : inferred ?? "";
  return {
    mediaSourceId: source.id,
    extensionId: variant,
    externalId: source.externalId,
    language: canonicalLang(source.extensionLang),
    chaptersSyncedAt: inferred && installedVariantsForSource(source, source.extensionId, installedVariants).length > 1
      ? null
      : source.chaptersSyncedAt ?? null,
    available: source.available,
  };
}

/** Explicit EN/PT-BR selections stay isolated; ALL combines attached enabled variants. */
export function buildChapterSourceRequests(
  sources: readonly MediaSource[] | null | undefined,
  selectedExtensionId: string,
  selectedExternalId: string,
  selectedLanguage: string,
  enabledLanguages: readonly string[],
  languageOrder: readonly string[],
  installedVariants: readonly InstalledLanguageVariant[] = [],
): ChapterSourceRequest[] {
  const rows = sources ?? [];
  const language = canonicalLang(selectedLanguage);
  if (language !== "all") return [selectedRequest(rows, selectedExtensionId, selectedExternalId, language, installedVariants)];

  const enabled = new Set(enabledLanguages.map(canonicalLang));
  const requests = new Map<string, ChapterSourceRequest>();
  for (const row of rows) {
    if (!row.extensionLang?.trim()) continue;
    const rowLanguage = canonicalLang(row.extensionLang);
    if (!enabled.has(rowLanguage) || !["all", "en", "pt-br"].includes(rowLanguage)) continue;
    const route = routeParts(selectedExtensionId);
    const isSelectedDefault = !route.variant && row.extensionId === route.base
      && row.externalId === selectedExternalId && rowLanguage === language;
    const request = isSelectedDefault
      ? selectedRequest(rows, selectedExtensionId, selectedExternalId, language, installedVariants)
      : requestForSource(row, installedVariants);
    if (request) requests.set(`${request.mediaSourceId ?? ""}\0${request.extensionId ?? ""}\0${request.externalId}`, request);
  }
  const selected = selectedRequest(rows, selectedExtensionId, selectedExternalId, language, installedVariants);
  requests.set(`${selected.mediaSourceId ?? ""}\0${selected.extensionId ?? ""}\0${selected.externalId}`, selected);
  const order = [...new Set(languageOrder.map(canonicalLang))];
  return [...requests.values()].sort((a, b) => {
    const ai = order.indexOf(a.language), bi = order.indexOf(b.language);
    return (ai < 0 ? Number.MAX_SAFE_INTEGER : ai) - (bi < 0 ? Number.MAX_SAFE_INTEGER : bi)
      || (a.mediaSourceId ?? "").localeCompare(b.mediaSourceId ?? "")
      || (a.extensionId ?? "").localeCompare(b.extensionId ?? "") || a.externalId.localeCompare(b.externalId);
  });
}
