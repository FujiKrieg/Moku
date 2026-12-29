import type { MediaSource } from "#lib/server-adapters/types.ts";
import { canonicalLang } from "#lib/core/lang.ts";

export interface LibraryManga {
  id: string;
  title: string;
  thumbnailUrl: string;
  unreadCount: number;
  downloadCount: number;
  contentType?: string | null;
  source: { id: string; displayName: string } | null;
  sources?: MediaSource[] | null;
}

export interface SourceNode {
  id:          string;
  displayName: string;
  iconUrl?:    string | null;
}

export interface SourceLibrary {
  sourceId: string;
  displayName: string;
  manga: LibraryManga[];
}

function sourceRouteId(source: MediaSource): string | null {
  const extensionId = source.extensionId?.trim();
  if (!extensionId) return null;
  const sourceId = source.sourceId?.trim();
  return sourceId && sourceId !== "0" ? `${extensionId}@${sourceId}` : extensionId;
}

function sourceVariantDisplayName(source: MediaSource): string {
  const name = source.extensionName?.trim() || source.packageName?.trim() || "Extension";
  if (/\s\((?:PT-BR|EN|ALL)\)$/i.test(name)) return name;
  const language = canonicalLang(source.extensionLang ?? "");
  return language && language !== "unknown" ? `${name} (${language.toUpperCase()})` : name;
}

export function libraryByExtension(
  libraryManga: LibraryManga[],
  pkgNameOf:     (sourceId: string) => string | undefined,
  pkgName:       string,
): SourceLibrary[] {
  const bySource = new Map<string, { displayName: string; manga: LibraryManga[] }>();
  for (const m of libraryManga) {
    const matchingSources = (m.sources ?? []).filter((source) =>
      source.kind === "extension"
      && !!source.extensionId
      && pkgNameOf(source.extensionId) === pkgName
    );

    if (matchingSources.length > 0) {
      // A title may be attached to multiple variants, but only its uniquely
      // active source (or a sole unambiguous source row) owns this Library view.
      // Never replace that identity with the extension's generic preferred row.
      const active = matchingSources.filter((source) => source.active);
      const selected = active.length === 1
        ? active[0]
        : active.length === 0 && matchingSources.length === 1
          ? matchingSources[0]
          : null;
      if (!selected) continue;

      const routeId = sourceRouteId(selected);
      if (!routeId) continue;
      const displayName = sourceVariantDisplayName(selected);
      if (!bySource.has(routeId)) bySource.set(routeId, { displayName, manga: [] });
      bySource.get(routeId)!.manga.push({
        ...m,
        source: { id: routeId, displayName },
      });
      continue;
    }

    // Compatibility path for older API snapshots that do not include MediaSource rows.
    if (!m.sources?.length && m.source && pkgNameOf(m.source.id) === pkgName) {
      if (!bySource.has(m.source.id)) {
        bySource.set(m.source.id, { displayName: m.source.displayName, manga: [] });
      }
      bySource.get(m.source.id)!.manga.push(m);
    }
  }
  return Array.from(bySource.entries())
    .map(([sourceId, group]) => ({ sourceId, displayName: group.displayName, manga: group.manga }))
    .filter(group => group.manga.length > 0);
}

export function libraryCountByPkg(
  libraryManga: LibraryManga[],
  pkgNameOf:     (sourceId: string) => string | undefined,
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const manga of libraryManga) {
    const packages = new Set<string>();
    for (const source of manga.sources ?? []) {
      if (source.kind !== "extension" || !source.extensionId) continue;
      const pkg = pkgNameOf(source.extensionId);
      if (pkg) packages.add(pkg);
    }
    if (packages.size === 0 && !manga.sources?.length && manga.source) {
      const pkg = pkgNameOf(manga.source.id);
      if (pkg) packages.add(pkg);
    }
    for (const pkg of packages) counts[pkg] = (counts[pkg] ?? 0) + 1;
  }
  return counts;
}


/** Group works whose recorded extension source is no longer available for reading. */
export function libraryByUnavailableSource(libraryManga: LibraryManga[]): SourceLibrary[] {
  const groups = new Map<string, SourceLibrary>();
  for (const manga of libraryManga) {
    const seenForMedia = new Set<string>();
    for (const source of manga.sources ?? []) {
      if (source.kind !== "extension" || source.available) continue;
      const sourceId = source.sourceId && source.sourceId !== "0" ? source.sourceId : null;
      const routeId = source.extensionId
        ? `${source.extensionId}${sourceId ? `@${sourceId}` : ""}`
        : `__removed__:${encodeURIComponent(source.packageName || source.extensionName || "unknown")}:${sourceId ?? source.id}`;
      if (seenForMedia.has(routeId)) continue;
      seenForMedia.add(routeId);
      let group = groups.get(routeId);
      if (!group) {
        group = { sourceId: routeId, displayName: source.extensionName || source.packageName || "Unavailable source", manga: [] };
        groups.set(routeId, group);
      }
      group.manga.push({ ...manga, source: { id: routeId, displayName: group.displayName } });
    }
  }
  return [...groups.values()].sort((a, b) => a.displayName.localeCompare(b.displayName));
}
