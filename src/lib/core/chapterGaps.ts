export interface ChapterNumberEntry {
  number: number | null | undefined;
  scanlator?: string | null;
}

export interface ChapterGapRange {
  after: number;
  before: number;
  missingCount: number;
  firstMissing: number;
  lastMissing: number;
  /** Keeps the boundary marker attached to the source whose sequence was analyzed. */
  sourceId?: string | null;
  sourceLanguage?: string | null;
}

export interface SourceChapterNumberEntry extends ChapterNumberEntry {
  sourceId?: string | null;
  sourceLanguage?: string | null;
}

export interface ChapterGapSourceAnalysis extends ChapterGapAnalysis {
  key: string;
  sourceId: string | null;
  sourceLanguage: string | null;
}

export interface ChapterGapAnalysis {
  missingChapterCount: number | null;
  ranges: ChapterGapRange[];
}

export interface ChapterGapMarkerEntry extends SourceChapterNumberEntry {
  id: string;
}

export type ChapterGapSortDirection = "asc" | "desc";

export function normalizedIntegerChapterNumber(value: number | null | undefined): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  const rounded = Math.round(value * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) >= 0.0001) return null;
  return Math.round(rounded);
}

/**
 * Finds internal gaps in a source's chapter numbering.
 * Decimal/special chapters are ignored, duplicate scanlator releases count once,
 * and sparse sequences without a consecutive pair remain inconclusive.
 */
export function analyzeMissingChapterNumbers(
  chapters: readonly ChapterNumberEntry[],
): ChapterGapAnalysis {
  const integers = [...new Set(
    chapters
      .map((chapter) => normalizedIntegerChapterNumber(chapter.number))
      .filter((number): number is number => number !== null),
  )].sort((a, b) => a - b);

  if (integers.length < 2) return { missingChapterCount: null, ranges: [] };

  let confirmedUnitStep = false;
  const ranges: ChapterGapRange[] = [];

  for (let index = 1; index < integers.length; index++) {
    const after = integers[index - 1];
    const before = integers[index];
    const difference = before - after;

    if (difference === 1) {
      confirmedUnitStep = true;
    } else if (difference > 1) {
      const missingCount = difference - 1;
      ranges.push({
        after,
        before,
        missingCount,
        firstMissing: after + 1,
        lastMissing: before - 1,
      });
    }
  }

  const missingChapterCount = ranges.reduce((sum, range) => sum + range.missingCount, 0);
  if (missingChapterCount > 0 && !confirmedUnitStep) {
    return { missingChapterCount: null, ranges: [] };
  }

  return { missingChapterCount, ranges };
}

/** Backwards-compatible count API; the total is derived from the ranges. */
export function countMissingChapterNumbers(
  chapters: readonly ChapterNumberEntry[],
): number | null {
  return analyzeMissingChapterNumbers(chapters).missingChapterCount;
}

function chapterSourceKey(sourceId?: string | null, sourceLanguage?: string | null): string {
  const id = sourceId?.trim();
  if (id) return `source:${id}`;
  const language = sourceLanguage?.trim().toLowerCase().replace(/_/g, "-");
  return language ? `language:${language}` : "default";
}

/**
 * Analyze each source independently. ALL mode can combine multiple languages,
 * whose chapter numbers are separate sequences and must never be merged.
 * Older remote servers without sourceId fall back to the source language.
 */
export function analyzeMissingChapterNumbersBySource(
  chapters: readonly SourceChapterNumberEntry[],
): ChapterGapSourceAnalysis[] {
  const groups = new Map<string, {
    sourceId: string | null;
    sourceLanguage: string | null;
    chapters: ChapterNumberEntry[];
  }>();

  for (const chapter of chapters) {
    const sourceId = chapter.sourceId?.trim() || null;
    const sourceLanguage = chapter.sourceLanguage?.trim() || null;
    const key = chapterSourceKey(sourceId, sourceLanguage);
    let group = groups.get(key);
    if (!group) {
      group = { sourceId, sourceLanguage, chapters: [] };
      groups.set(key, group);
    }
    group.chapters.push({ number: chapter.number, scanlator: chapter.scanlator });
  }

  return [...groups.entries()].map(([key, group]) => {
    const analysis = analyzeMissingChapterNumbers(group.chapters);
    return {
      key,
      sourceId: group.sourceId,
      sourceLanguage: group.sourceLanguage,
      missingChapterCount: analysis.missingChapterCount,
      ranges: analysis.ranges.map((range) => ({
        ...range,
        sourceId: group.sourceId,
        sourceLanguage: group.sourceLanguage,
      })),
    };
  });
}

/**
 * Places markers at the first visible copy of the next boundary chapter.
 * Both boundaries must be visible, and both must belong to the same source.
 * This prevents an EN boundary from being paired with a PT-BR chapter in ALL mode.
 */
export function mapChapterGapMarkers(
  chapters: readonly ChapterGapMarkerEntry[],
  ranges: readonly ChapterGapRange[],
  direction: ChapterGapSortDirection,
): Map<string, ChapterGapRange> {
  const firstVisibleIdBySourceAndNumber = new Map<string, string>();

  for (const chapter of chapters) {
    const number = normalizedIntegerChapterNumber(chapter.number);
    if (number === null) continue;
    const key = `${chapterSourceKey(chapter.sourceId, chapter.sourceLanguage)}\u0000${number}`;
    if (!firstVisibleIdBySourceAndNumber.has(key)) {
      firstVisibleIdBySourceAndNumber.set(key, chapter.id);
    }
  }

  const markers = new Map<string, ChapterGapRange>();
  for (const range of ranges) {
    const sourceKey = chapterSourceKey(range.sourceId, range.sourceLanguage);
    const afterId = firstVisibleIdBySourceAndNumber.get(`${sourceKey}\u0000${range.after}`);
    const beforeId = firstVisibleIdBySourceAndNumber.get(`${sourceKey}\u0000${range.before}`);
    if (!afterId || !beforeId) continue;
    markers.set(direction === "asc" ? beforeId : afterId, range);
  }

  return markers;
}
