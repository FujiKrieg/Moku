import { test } from "node:test";
import assert from "node:assert/strict";
import type { MediaSource } from "#lib/server-adapters/types.ts";
import { buildChapterSourceRequests, chapterSourceRequestForStoredChapter, hasAvailableRemoteChapterSource, resolveSelectedSourceLanguage, selectPersistedSourceForLocalReading, selectReaderMediaSource } from "#lib/core/chapterSourceSelection.ts";

function source(overrides: Partial<MediaSource> & Pick<MediaSource, "extensionId" | "sourceId" | "externalId" | "extensionLang">): MediaSource {
 return { id: `${overrides.extensionId}-${overrides.sourceId ?? "default"}`, kind: "extension", extensionName: "Reader", extensionIconUrl: null, packageName: "org.example.reader", title: "Naruto", coverUrl: null, active: false, priority: 0, chapterCount: 0, available: true, extensionRemovedAt: null, chaptersSyncedAt: "2026-12-25T00:00:00Z", addedAt: "2026-12-25T00:00:00Z", ...overrides };
}
const variants = [
 source({ extensionId: "42", sourceId: "10", externalId: "naruto", extensionLang: "pt-br" }),
 source({ extensionId: "42", sourceId: "20", externalId: "naruto", extensionLang: "en" }),
 source({ extensionId: "42", sourceId: "30", externalId: "naruto", extensionLang: "all" }),
 source({ extensionId: "42", sourceId: "40", externalId: "naruto", extensionLang: "fr" }),
];
const enabled = ["all", "en", "pt-br"], order = ["pt-br", "en", "all"];

test("Portuguese and English selections stay on their exact variants", () => {
 const pt = buildChapterSourceRequests(variants, "42@10", "naruto", "pt-BR", enabled, order);
 const en = buildChapterSourceRequests(variants, "42@20", "naruto", "en", enabled, order);
 assert.deepEqual(pt.map(x => [x.extensionId,x.language]), [["42@10","pt-br"]]);
 assert.deepEqual(en.map(x => [x.extensionId,x.language]), [["42@20","en"]]);
});

test("ALL combines enabled variants in configured priority order", () => {
 const result = buildChapterSourceRequests(variants, "42@30", "naruto", "all", enabled, order);
 assert.deepEqual(result.map(x => [x.extensionId,x.language]), [["42@10","pt-br"],["42@20","en"],["42@30","all"]]);
});

test("ALL excludes disabled and unsupported languages while retaining the selected source", () => {
 const result = buildChapterSourceRequests(variants, "42@30", "naruto", "all", ["all","en"], ["en","all"]);
 assert.deepEqual(result.map(x => [x.extensionId,x.language]), [["42@20","en"],["42@30","all"]]);
});

test("legacy base routes keep the exact attached language variant", () => {
 const pt = buildChapterSourceRequests(variants, "42", "naruto", "pt-BR", enabled, order);
 const en = buildChapterSourceRequests(variants, "42", "naruto", "en", enabled, order);
 assert.deepEqual(pt.map(x => [x.extensionId,x.language]), [["42@10","pt-br"]]);
 assert.deepEqual(en.map(x => [x.extensionId,x.language]), [["42@20","en"]]);
});

test("legacy rows missing sourceId infer one unique installed variant by language and package", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const result = buildChapterSourceRequests([legacy], "42", "naruto", "pt-br", enabled, order, installed);
 assert.equal(result[0].extensionId, "42@10");
 assert.equal(result[0].language, "pt-br");
});

test("inferring a missing PT-BR variant forces one exact-variant inventory refresh", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const result = buildChapterSourceRequests([legacy], "42", "naruto", "pt-br", enabled, order, installed);
 assert.equal(result[0].extensionId, "42@10");
 assert.equal(result[0].chaptersSyncedAt, null);
});

test("ALL refreshes a legacy row when its missing language variant is inferred", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const result = buildChapterSourceRequests([legacy], "42", "naruto", "all", enabled, order, installed);
 const portuguese = result.find((request) => request.language === "pt-br");
 assert.ok(portuguese);
 assert.equal(portuguese.extensionId, "42@10");
 assert.equal(portuguese.chaptersSyncedAt, null);
});
test("a single installed variant does not force repeated inventory refresh", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "novel-1", extensionLang: "pt-br" });
 const installed = [{ id: "42", lang: "pt-br", packageName: "org.example.reader" }];
 const result = buildChapterSourceRequests([legacy], "42", "novel-1", "pt-br", enabled, order, installed);
 assert.equal(result[0].extensionId, "42");
 assert.equal(result[0].chaptersSyncedAt, legacy.chaptersSyncedAt);
});

test("a package-less legacy source never falls back to the base route", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br", packageName: "" });
 const installed = [{ id: "42@10", lang: "pt-br", packageName: "org.example.reader" }];
 const result = buildChapterSourceRequests([legacy], "42", "naruto", "pt-br", enabled, order, installed);
 assert.equal(result[0].extensionId, "");
 assert.equal(result[0].mediaSourceId, legacy.id);
 assert.equal(result[0].chaptersSyncedAt, legacy.chaptersSyncedAt);
});

test("ambiguous legacy language variants keep local identity and reject remote routing", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
  { id: "42@11", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const [request] = buildChapterSourceRequests([legacy], "42", "naruto", "pt-br", enabled, order, installed);
 assert.equal(request.extensionId, "");
 assert.equal(request.mediaSourceId, legacy.id);
 assert.equal(request.language, "pt-br");
 assert.equal(request.chaptersSyncedAt, legacy.chaptersSyncedAt);
});

test("legacy rows never infer a variant from another package or use the base route", () => {
 const legacy = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const installed = [{ id: "42@10", lang: "pt-br", packageName: "org.other.reader" }];
 const [request] = buildChapterSourceRequests([legacy], "42", "naruto", "pt-br", enabled, order, installed);
 assert.equal(request.extensionId, "");
 assert.equal(request.mediaSourceId, legacy.id);
});


test("explicit PT-BR route refreshes an untyped legacy source through the exact variant", () => {
 const legacyEnglishLabel = source({
  extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "en",
 });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const result = buildChapterSourceRequests(
  [legacyEnglishLabel], "42@10", "naruto", "pt-br", enabled, order, installed,
 );
 assert.equal(result[0].extensionId, "42@10");
 assert.equal(result[0].language, "pt-br");
 assert.equal(result[0].chaptersSyncedAt, null);
});

test("legacy library source keeps its recorded English language when global preference is PT-BR", () => {
 const legacyEnglish = source({
  extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "en",
 });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
 ];
 const selectedLanguage = resolveSelectedSourceLanguage(legacyEnglish, "pt-br");
 assert.equal(selectedLanguage, "en");
 const result = buildChapterSourceRequests(
  [legacyEnglish], "42", "naruto", selectedLanguage, enabled, order, installed,
 );
 assert.deepEqual(result.map((request) => [request.extensionId, request.language]), [["42", "en"]]);
 assert.equal(result[0].chaptersSyncedAt, null);
});

test("legacy library source preserves ALL as its actual language", () => {
 const legacyAll = source({
  extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "all",
 });
 assert.equal(resolveSelectedSourceLanguage(legacyAll, "pt-br"), "all");
});

test("legacy library source falls back to the route language only when its language is unknown", () => {
 const legacyUnknown = source({
  extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "unknown",
 });
 assert.equal(resolveSelectedSourceLanguage(legacyUnknown, "pt-br"), "pt-br");
});

test("a persisted chapter keeps its exact database source identity without extension fallback", () => {
 const request = chapterSourceRequestForStoredChapter({ sourceId: "103" });
 assert.deepEqual(request, {
  mediaSourceId: "103",
  extensionId: "",
  externalId: "",
  language: "unknown",
  chaptersSyncedAt: null,
  available: false,
 });
});

test("a chapter without an exact stored source identity is not reassigned", () => {
 assert.equal(chapterSourceRequestForStoredChapter({ sourceId: null }), null);
 assert.equal(chapterSourceRequestForStoredChapter({ sourceId: "0" }), null);
 assert.equal(chapterSourceRequestForStoredChapter({ sourceId: "97@2" }), null);
});

test("a stored chapter keeps its exact PT-BR source metadata while loading only persisted chapters", () => {
 const ptSource = source({
  id: "103",
  extensionId: null,
  sourceId: "10",
  externalId: "naruto-pt",
  extensionLang: "pt-br",
  available: false,
  chaptersSyncedAt: "2026-12-27T10:00:00Z",
 });
 const request = chapterSourceRequestForStoredChapter({ sourceId: "103" }, [ptSource]);
 assert.deepEqual(request, {
  mediaSourceId: "103",
  extensionId: "",
  externalId: "naruto-pt",
  language: "pt-br",
  chaptersSyncedAt: "2026-12-27T10:00:00Z",
  available: false,
 });
});

test("ALL does not route an ambiguous legacy PT-BR source through a base EN extension", () => {
 const legacyPt = source({ extensionId: "42", sourceId: null, externalId: "naruto", extensionLang: "pt-br" });
 const exactAll = source({ extensionId: "42", sourceId: "30", externalId: "naruto", extensionLang: "all" });
 const installed = [
  { id: "42", lang: "en", packageName: "org.example.reader" },
  { id: "42@10", lang: "pt-br", packageName: "org.example.reader" },
  { id: "42@11", lang: "pt-br", packageName: "org.example.reader" },
  { id: "42@30", lang: "all", packageName: "org.example.reader" },
 ];
 const requests = buildChapterSourceRequests([legacyPt, exactAll], "42@30", "naruto", "all", enabled, order, installed);
 const pt = requests.find(request => request.language === "pt-br");
 assert.ok(pt);
 assert.equal(pt.extensionId, "");
 assert.equal(pt.mediaSourceId, legacyPt.id);
});

test("local chapter reading selects the one active detached source among persisted variants", () => {
 const detachedPt = source({
  id: "101", extensionId: null, sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: true,
 });
 const detachedEn = source({
  id: "102", extensionId: null, sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: false, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([detachedPt, detachedEn])?.id, "101");
});

test("local chapter reading selects a sole detached source when no source is marked active", () => {
 const detached = source({
  id: "103", extensionId: null, sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([detached])?.id, "103");
});

test("local chapter reading refuses multiple detached sources without one active owner", () => {
 const detachedPt = source({
  id: "101", extensionId: null, sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: false,
 });
 const detachedEn = source({
  id: "102", extensionId: null, sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: false, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([detachedPt, detachedEn]), null);
});

test("local chapter reading refuses multiple active detached sources and ignores attached/local sources", () => {
 const detachedPt = source({
  id: "101", extensionId: null, sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: true,
 });
 const detachedEn = source({
  id: "102", extensionId: null, sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: false, active: true,
 });
 const attached = source({
  id: "103", extensionId: "42", sourceId: "30", externalId: "naruto-attached",
  extensionLang: "all", available: true, active: false,
 });
 const local = { ...attached, id: "104", kind: "local" as const, extensionId: null };
 assert.equal(selectPersistedSourceForLocalReading([detachedPt, detachedEn]), null);
 assert.equal(selectPersistedSourceForLocalReading([attached, local]), null);
});

test("local chapter reading selects an unavailable attached source only when it is the active owner", () => {
 const unavailablePt = source({
  id: "105", extensionId: "42", sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: true,
 });
 const availableEn = source({
  id: "106", extensionId: "42", sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: true, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([unavailablePt, availableEn])?.id, "105");
});

test("local chapter reading selects one unavailable attached source when no row is active", () => {
 const unavailablePt = source({
  id: "107", extensionId: "42", sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([unavailablePt])?.id, "107");
});

test("local chapter reading does not guess between one unavailable and one available attached source without an active owner", () => {
 const unavailablePt = source({
  id: "108", extensionId: "42", sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: false,
 });
 const availableEn = source({
  id: "109", extensionId: "42", sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: true, active: false,
 });
 assert.equal(selectPersistedSourceForLocalReading([unavailablePt, availableEn]), null);
});

test("a local-only persisted source retries chapters without requesting an online refresh", () => {
 const local = chapterSourceRequestForStoredChapter({ sourceId: "103" });
 assert.ok(local);
 assert.equal(hasAvailableRemoteChapterSource([local]), false);
});

test("a source-scoped retry requests refresh when at least one selected source is online", () => {
 const online = buildChapterSourceRequests(
  variants, "42@10", "naruto", "pt-br", enabled, order,
 );
 assert.equal(hasAvailableRemoteChapterSource(online), true);
});

test("ALL can refresh online variants while preserving detached sources as local-only", () => {
 const attached = source({
  id: "110", extensionId: "42", sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: true, active: true,
 });
 const detached = source({
  id: "111", extensionId: null, sourceId: "20", externalId: "naruto-en",
  extensionLang: "en", available: false, active: false,
 });
 const requests = [
  buildChapterSourceRequests([attached], "42@10", "naruto-pt", "pt-br", enabled, order)[0],
  chapterSourceRequestForStoredChapter({ sourceId: "111" }, [detached]),
 ].filter((request): request is NonNullable<typeof request> => request !== null);
 assert.equal(hasAvailableRemoteChapterSource(requests), true);
 assert.equal(requests.some(request => request.mediaSourceId === "111" && !request.extensionId), true);
});

test("unavailable extension variants do not cause a retry to report a false remote-sync failure", () => {
 const unavailable = source({
  id: "112", extensionId: null, sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: false, active: true,
 });
 const request = chapterSourceRequestForStoredChapter({ sourceId: "112" }, [unavailable]);
 assert.ok(request);
 assert.equal(hasAvailableRemoteChapterSource([request]), false);
});

test("a source whose extension was removed remains eligible for local chapter reads", () => {
 const removed = source({
  id: "113", extensionId: "42", sourceId: "10", externalId: "naruto-pt",
  extensionLang: "pt-br", available: true, active: true,
  extensionRemovedAt: "2026-12-28T00:00:00Z",
 });
 assert.equal(selectPersistedSourceForLocalReading([removed])?.id, "113");
});


test("reader header uses the exact chapter MediaSource even when another variant is active", () => {
 const pt = source({ id: "pt-row", extensionId: "103", sourceId: "35546023386335815", externalId: "berserk", extensionLang: "pt-br", active: false });
 const en = source({ id: "en-row", extensionId: "103", sourceId: "1448906013733277368", externalId: "berserk", extensionLang: "en", active: true });
 assert.equal(selectReaderMediaSource({ sourceId: "pt-row" }, [en, pt], [])?.id, "pt-row");
});

test("legacy chapter without sourceId uses its one source-scoped PT-BR request", () => {
 const pt = source({ id: "pt-row", extensionId: "103", sourceId: "35546023386335815", externalId: "berserk", extensionLang: "pt-br", active: false });
 const en = source({ id: "en-row", extensionId: "103", sourceId: "1448906013733277368", externalId: "berserk", extensionLang: "en", active: true });
 const request = {
  mediaSourceId: "pt-row",
  extensionId: "103@35546023386335815",
  externalId: "berserk",
  language: "pt-br",
  chaptersSyncedAt: null,
  available: true,
 };
 assert.equal(selectReaderMediaSource({ sourceId: null }, [en, pt], [request])?.id, "pt-row");
});

test("reader does not guess the active language when source identity is ambiguous", () => {
 const pt = source({ id: "pt-row", extensionId: "103", sourceId: "35546023386335815", externalId: "berserk", extensionLang: "pt-br", active: false });
 const en = source({ id: "en-row", extensionId: "103", sourceId: "1448906013733277368", externalId: "berserk", extensionLang: "en", active: true });
 const requests = [
  { mediaSourceId: "pt-row", extensionId: "103@35546023386335815", externalId: "berserk", language: "pt-br", chaptersSyncedAt: null, available: true },
  { mediaSourceId: "en-row", extensionId: "103@1448906013733277368", externalId: "berserk", language: "en", chaptersSyncedAt: null, available: true },
 ];
 assert.equal(selectReaderMediaSource({ sourceId: null }, [en, pt], requests), null);
 assert.equal(selectReaderMediaSource({ sourceId: null }, [en, pt], []), null);
});
