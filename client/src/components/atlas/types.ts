export type AtlasCharacter = {
  id: string;
  name: string;
  tier: number | string | null;
  universe: string;
  image: string;
  ranked: boolean;
  aliases?: string[] | string;
  profile: Record<string, unknown>;
  sourceUrl?: string;
  [key: string]: unknown;
};

export type ResearchInfo = {
  edition?: string;
  researchedAt?: string;
  conditions?: string;
  method?: string;
};

export type ResearchCounts = {
  total: number;
  inAnalysis: number;
  inResearch: number;
  individualWinners: number;
  specialOutcomes: number;
  stale: number;
};

export type CatalogResponse = {
  characters: AtlasCharacter[];
  researchInfo: ResearchInfo;
  researchCounts: ResearchCounts;
};

export type ResearchLookup = {
  pairKey: string;
  status: "analysis" | "research" | "outdated" | "favored" | "inconclusive" | "unknown";
  winnerId?: string | null;
  resultLabel?: string | null;
  sourceCategory?: string | null;
  sourceNumber?: string | null;
  edition?: string;
  researchedAt?: string;
  isStale?: boolean;
};
