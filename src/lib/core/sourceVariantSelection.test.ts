import { test } from "node:test";
import assert from "node:assert/strict";
import type { MediaSource } from "#lib/server-adapters/types.ts";
import { activateReaderSourceVariant, applySelectedSourcePresentation, routeForSavedLibrarySource, selectMediaSourceVariant } from "#lib/core/sourceVariantSelection.ts";

function source(sourceId: string, extensionLang: string, active = false): MediaSource {
  return {
    kind: "extension",
    extensionId: "97",
    sourceId,
    externalId: "berserk",
    extensionName: "Mangabal",
    extensionLang,
    active,
  } as unknown as MediaSource;
}

const variants = [
  source("1", "en", true),
  source("2", "pt-br", false),
];

test("base browse routes select the source matching the installed language", () => {
  assert.equal(selectMediaSourceVariant(variants, "97", "berserk", "pt-BR")?.sourceId, "2");
});

test("library media routes prefer their active attached source", () => {
  assert.equal(selectMediaSourceVariant(variants, "97", "berserk", "pt-BR", true)?.sourceId, "1");
});

test("explicit variant routes always select that exact source", () => {
  assert.equal(selectMediaSourceVariant(variants, "97@2", "berserk", "en", true)?.sourceId, "2");
});



test("library base routes are qualified with the active saved source before metadata lookup", () => {
  assert.equal(routeForSavedLibrarySource(variants, "97", "berserk"), "97@1");
});

test("library routes keep a sole saved source when no active flag exists", () => {
  assert.equal(routeForSavedLibrarySource([source("2", "pt-br")], "97", "berserk"), "97@2");
});

test("ambiguous saved sources without an active owner do not guess a language", () => {
  const ambiguous = [source("1", "en"), source("2", "pt-br")];
  assert.equal(routeForSavedLibrarySource(ambiguous, "97", "berserk"), null);
});

test("explicit source routes are not rewritten by library source selection", () => {
  assert.equal(routeForSavedLibrarySource(variants, "97@2", "berserk"), "97@2");
});

test("selected source presentation replaces shared title metadata without changing identity fields", () => {
  const media = {
    id: "media-1",
    title: "English title",
    description: "English synopsis",
    status: "ONGOING",
    author: "English author",
    artist: "English artist",
    thumbnailUrl: "shared-cover",
  };
  const portuguese = {
    ...source("2", "pt-br"),
    title: "Título em português",
    description: "Sinopse em português",
    status: "COMPLETED",
    author: "Autor brasileiro",
    artist: "Artista brasileiro",
  };

  const result = applySelectedSourcePresentation(media, portuguese);

  assert.equal(result.title, "Título em português");
  assert.equal(result.description, "Sinopse em português");
  assert.equal(result.status, "COMPLETED");
  assert.equal(result.author, "Autor brasileiro");
  assert.equal(result.artist, "Artista brasileiro");
  assert.equal(result.id, "media-1");
  assert.equal(result.thumbnailUrl, "shared-cover");
});

test("missing source presentation fields keep the title-level fallback", () => {
  const media = {
    title: "English title",
    description: "Shared synopsis",
    status: "ONGOING",
    author: "Shared author",
    artist: "Shared artist",
  };
  const sparseSource = {
    ...source("2", "pt-br"),
    title: "   ",
    description: null,
    status: "",
    author: null,
    artist: undefined,
  };

  const result = applySelectedSourcePresentation(media, sparseSource);

  assert.deepEqual(result, media);
});

test("a library base route refuses to resolve when source metadata is missing", () => {
  assert.equal(routeForSavedLibrarySource(undefined, "97", "berserk"), null);
  assert.equal(routeForSavedLibrarySource([], "97", "berserk"), null);
});

test("a library route refuses multiple active owners instead of choosing the first", () => {
  const ambiguous = [source("1", "en", true), source("2", "pt-br", true)];
  assert.equal(routeForSavedLibrarySource(ambiguous, "97", "berserk"), null);
});

test("resuming a stored non-active variant marks only that exact source active in reader state", () => {
  const savedVariants = variants.map((item, index) => ({ ...item, id: `97-${index + 1}` }));
  const resumed = activateReaderSourceVariant({ sources: savedVariants }, "97-2");

  assert.deepEqual(
    resumed.sources?.map(item => [item.id, item.active]),
    [["97-1", false], ["97-2", true]],
  );
  assert.equal(savedVariants[0].active, true, "the persisted source fixtures must remain unchanged");
  assert.equal(savedVariants[1].active, false, "the Library source preference must not be mutated");
});

test("reader source activation refuses an unknown stored source ID instead of guessing", () => {
  const media = { sources: variants };
  assert.equal(activateReaderSourceVariant(media, "missing-source"), media);
});
