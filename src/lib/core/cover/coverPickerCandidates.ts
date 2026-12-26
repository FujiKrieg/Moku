import type { CoverCandidate } from "#lib/core/cover/coverResolver.ts";

export type CoverSearchMatchInput = {
  title: string;
  source: string;
  url: string;
  relevance: number;
};

export type CoverSearchMatch = CoverSearchMatchInput & { candidateIndex: number };

export function composeCoverPickerCandidates(
  baseCandidates: CoverCandidate[],
  searchMatches: CoverSearchMatchInput[],
): {
  matches: CoverSearchMatch[];
  candidates: CoverCandidate[];
} {
  const matches = searchMatches.map((match, index) => ({
    ...match,
    candidateIndex: baseCandidates.length + index,
  }));

  return {
    matches,
    candidates: [
      ...baseCandidates,
      ...matches.map((match) => ({
        mangaId: "__global_search__",
        url: match.url,
        label: `${match.title} · ${match.source}`,
        isActive: false,
      })),
    ],
  };
}
