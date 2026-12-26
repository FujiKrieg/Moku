import { test } from "node:test";
import assert from "node:assert/strict";
import { composeCoverPickerCandidates } from "#lib/core/cover/coverPickerCandidates.ts";

const base = [
  { mangaId: "local-1", url: "/cover/local-1", label: "Library", isActive: true },
];

const matches = [
  { title: "Naruto", source: "Xcomic", url: "/cover/naruto", relevance: 1, candidateIndex: 99 },
  { title: "Naruto Shippuden", source: "Manga Ball", url: "/cover/naruto-2", relevance: 0.98, candidateIndex: 100 },
];

test("maps global cover results to indexes after the current base candidates", () => {
  const result = composeCoverPickerCandidates(base, matches);

  assert.deepEqual(result.matches.map((item) => item.candidateIndex), [1, 2]);
  assert.deepEqual(result.candidates.slice(1).map((item) => item.mangaId), [
    "__global_search__",
    "__global_search__",
  ]);
  assert.deepEqual(result.candidates.slice(1).map((item) => item.label), [
    "Naruto · Xcomic",
    "Naruto Shippuden · Manga Ball",
  ]);
});

test("recomputes result indexes when the base candidate list changes", () => {
  const expandedBase = [
    ...base,
    { mangaId: "local-2", url: "/cover/local-2", label: "Linked source", isActive: false },
  ];
  const result = composeCoverPickerCandidates(expandedBase, matches);

  assert.deepEqual(result.matches.map((item) => item.candidateIndex), [2, 3]);
  assert.equal(result.candidates[result.matches[0].candidateIndex].url, "/cover/naruto");
  assert.equal(result.candidates[result.matches[1].candidateIndex].url, "/cover/naruto-2");
});

test("supports an empty base candidate list", () => {
  const result = composeCoverPickerCandidates([], matches);
  assert.deepEqual(result.matches.map((item) => item.candidateIndex), [0, 1]);
  assert.equal(result.candidates.length, 2);
});
