import { test } from "node:test";
import assert from "node:assert/strict";
import {
  analyzeMissingChapterNumbers,
  analyzeMissingChapterNumbersBySource,
  countMissingChapterNumbers,
  mapChapterGapMarkers,
  type ChapterGapRange,
} from "#lib/core/chapterGaps.ts";

const chapters = (...numbers: number[]) => numbers.map((number) => ({ number }));

test("reports no gaps for a continuous integer sequence", () => {
  const result = analyzeMissingChapterNumbers(chapters(1, 2, 3, 4, 5));
  assert.equal(result.missingChapterCount, 0);
  assert.deepEqual(result.ranges, []);
});

test("counts 1,2,3,7,8 as three missing chapters", () => {
  const result = analyzeMissingChapterNumbers(chapters(1, 2, 3, 7, 8));
  assert.equal(result.missingChapterCount, 3);
  assert.deepEqual(result.ranges, [{
    after: 3, before: 7, missingCount: 3, firstMissing: 4, lastMissing: 6,
  }]);
});

test("counts the long internal gap between chapters 3 and 34", () => {
  const result = analyzeMissingChapterNumbers(chapters(3, 34, 35, 36, 37, 38));
  assert.equal(result.missingChapterCount, 30);
  assert.deepEqual(result.ranges, [{
    after: 3, before: 34, missingCount: 30, firstMissing: 4, lastMissing: 33,
  }]);
});

test("returns the exact boundaries and missing numbers for a single gap", () => {
  const result = analyzeMissingChapterNumbers(chapters(1, 2, 5, 6));
  assert.equal(result.missingChapterCount, 2);
  assert.deepEqual(result.ranges, [{
    after: 2, before: 5, missingCount: 2, firstMissing: 3, lastMissing: 4,
  }]);
  assert.equal(countMissingChapterNumbers(chapters(1, 2, 5, 6)), 2);
});

test("sums multiple disjoint ranges without duplicating the count", () => {
  const result = analyzeMissingChapterNumbers(chapters(1, 3, 4, 7, 8, 11));
  assert.equal(result.missingChapterCount, 5);
  assert.deepEqual(result.ranges, [
    { after: 1, before: 3, missingCount: 1, firstMissing: 2, lastMissing: 2 },
    { after: 4, before: 7, missingCount: 2, firstMissing: 5, lastMissing: 6 },
    { after: 8, before: 11, missingCount: 2, firstMissing: 9, lastMissing: 10 },
  ]);
});

test("reports a gap omitted by every scanlator", () => {
  const inventory = [
    { number: 1, scanlator: "A" },
    { number: 2, scanlator: "A" },
    { number: 4, scanlator: "A" },
    { number: 1, scanlator: "B" },
    { number: 2, scanlator: "B" },
    { number: 4, scanlator: "B" },
  ];
  assert.equal(countMissingChapterNumbers(inventory), 1);
});

test("combines duplicate releases from different scanlators", () => {
  const inventory = [
    { number: 1, scanlator: "A" },
    { number: 2, scanlator: "A" },
    { number: 2, scanlator: "B" },
    { number: 3, scanlator: "B" },
    { number: 4, scanlator: "B" },
  ];
  const result = analyzeMissingChapterNumbers(inventory);
  assert.equal(result.missingChapterCount, 0);
  assert.deepEqual(result.ranges, []);
});

test("ignores decimal specials while checking integer chapters", () => {
  assert.equal(countMissingChapterNumbers(chapters(1, 2, 2.5, 3, 4, 4.5)), 0);
  const result = analyzeMissingChapterNumbers(chapters(1, 2, 2.5, 5));
  assert.equal(result.missingChapterCount, 2);
  assert.deepEqual(result.ranges, [{
    after: 2, before: 5, missingCount: 2, firstMissing: 3, lastMissing: 4,
  }]);
});

test("returns unknown for sparse sequences without evidence of unit numbering", () => {
  const result = analyzeMissingChapterNumbers(chapters(1, 3, 5, 7));
  assert.equal(result.missingChapterCount, null);
  assert.deepEqual(result.ranges, []);
});

test("ignores non-positive, non-finite and unnumbered entries", () => {
  assert.equal(countMissingChapterNumbers([
    { number: null }, { number: 0 }, { number: -1 },
    { number: Number.NaN }, { number: Number.POSITIVE_INFINITY }, { number: 1 },
  ]), null);
});

test("keeps chapter-gap analysis and markers isolated by exact source in ALL mode", () => {
  const chapters = [
    { id: "en-1", sourceId: "source-en", sourceLanguage: "en", number: 1 },
    { id: "en-2", sourceId: "source-en", sourceLanguage: "en", number: 2 },
    { id: "en-4", sourceId: "source-en", sourceLanguage: "en", number: 4 },
    { id: "pt-1", sourceId: "source-pt", sourceLanguage: "pt-br", number: 1 },
    { id: "pt-2", sourceId: "source-pt", sourceLanguage: "pt-br", number: 2 },
    { id: "pt-3", sourceId: "source-pt", sourceLanguage: "pt-br", number: 3 },
    { id: "pt-4", sourceId: "source-pt", sourceLanguage: "pt-br", number: 4 },
  ];
  const analyses = analyzeMissingChapterNumbersBySource(chapters);
  assert.deepEqual(analyses.map((source) => [
    source.sourceId, source.sourceLanguage, source.missingChapterCount,
  ]), [
    ["source-en", "en", 1],
    ["source-pt", "pt-br", 0],
  ]);
  assert.deepEqual(analyses[0].ranges, [{
    after: 2, before: 4, missingCount: 1, firstMissing: 3, lastMissing: 3,
    sourceId: "source-en", sourceLanguage: "en",
  }]);

  const markers = mapChapterGapMarkers(chapters, analyses.flatMap((source) => source.ranges), "asc");
  assert.deepEqual([...markers.keys()], ["en-4"]);
});

test("older servers without sourceId still separate known language sequences", () => {
  const result = analyzeMissingChapterNumbersBySource([
    { sourceLanguage: "en", number: 1 },
    { sourceLanguage: "en", number: 2 },
    { sourceLanguage: "en", number: 4 },
    { sourceLanguage: "pt_br", number: 1 },
    { sourceLanguage: "pt_br", number: 2 },
    { sourceLanguage: "pt_br", number: 3 },
    { sourceLanguage: "pt_br", number: 4 },
  ]);
  assert.deepEqual(result.map((source) => [source.sourceLanguage, source.missingChapterCount]), [
    ["en", 1],
    ["pt_br", 0],
  ]);
});

test("maps ascending and descending markers to the first visible boundary copy", () => {
  const range: ChapterGapRange = {
    after: 3, before: 7, missingCount: 3, firstMissing: 4, lastMissing: 6,
  };
  const ascending = mapChapterGapMarkers([
    { id: "three", number: 3 },
    { id: "seven-a", number: 7 },
    { id: "seven-b", number: 7 },
    { id: "eight", number: 8 },
  ], [range], "asc");
  assert.deepEqual([...ascending.entries()], [["seven-a", range]]);

  const descending = mapChapterGapMarkers([
    { id: "eight", number: 8 },
    { id: "seven-a", number: 7 },
    { id: "seven-b", number: 7 },
    { id: "three", number: 3 },
  ], [range], "desc");
  assert.deepEqual([...descending.entries()], [["three", range]]);
});

test("does not place a range marker when filtering hides either boundary", () => {
  const range: ChapterGapRange = {
    after: 3, before: 7, missingCount: 3, firstMissing: 4, lastMissing: 6,
  };
  const markers = mapChapterGapMarkers([
    { id: "three", number: 3 }, { id: "eight", number: 8 },
  ], [range], "asc");
  assert.equal(markers.size, 0);
});
