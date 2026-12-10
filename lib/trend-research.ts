import records from "./trend-research.json";
import type { CatalogueTrend } from "./trend-examples";

export type LocalEvidence = {
  year: number;
  kind: string;
  observation: string;
  publisher: string;
  url: string;
};

type Research = { article: string; local: LocalEvidence; catalogue?: Omit<CatalogueTrend, "slug"> };
export const research = new Map<string, Research>(Object.entries(records));
export const researchedTrends: CatalogueTrend[] = Array.from(research).flatMap(
  ([slug, topic]) => topic.catalogue ? [{ slug, ...topic.catalogue }] : [],
);
