import type { BusinessBrief, Season } from "./seasons";
import type { CampaignDraft } from "../supabase/functions/_shared/campaign";

export type SeasonSummary = {
  trend: string; start: string; end: string; loggedDays: number;
  visitChange: number; salesChangeCents: number; contributionCents: number; campaignCostCents: number;
};
export type AssistantDraft = {
  trend: { slug: string; name: string }; brief: BusinessBrief; draft: CampaignDraft; evidence?: Season["evidence"];
};
export type AssistantReply = {
  answer: string; actions: string[]; references: { slug: string; name: string; evidence: NonNullable<Season["evidence"]> }[];
  proposal: AssistantDraft | null;
};
