export const campaignFields = {
  title: "Campaign name",
  theme: "Theme and fit",
  challenge: "Challenge",
  reward: "Reward",
  season: "Season and schedule",
  promotion: "Promotion",
  measurement: "How to measure it",
} as const;

export type CampaignDraft = Record<keyof typeof campaignFields, string>;
export type CampaignResult = {
  draft: CampaignDraft;
  maxRewards: number | null;
};

export const briefLimit = 2000;
const bodyLimit = 12_000;
const moneyPattern = /^(0|[1-9]\d{0,6})(?:\.\d{1,2})?$/;

export async function readCampaignRequest(request: Request) {
  if (Number(request.headers.get("content-length")) > bodyLimit) return null;

  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > bodyLimit) return null;
    const { trendSlug, brief, budget, unitCost } = JSON.parse(body);
    if (
      typeof trendSlug !== "string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(trendSlug) ||
      typeof brief !== "string" || brief.trim().length < 10 || brief.trim().length > briefLimit ||
      typeof budget !== "string" || typeof unitCost !== "string"
    ) return null;

    const fields = { trendSlug, brief: brief.trim(), budget, unitCost };
    if (!budget && !unitCost) return { ...fields, maxRewards: null };
    if (!moneyPattern.test(budget) || !moneyPattern.test(unitCost)) return null;

    const costCents = Math.round(Number(unitCost) * 100);
    if (!costCents) return null;
    const budgetCents = Math.round(Number(budget) * 100);
    return { ...fields, maxRewards: Math.floor(budgetCents / costCents) };
  } catch {
    return null;
  }
}

export const invalidCampaignInput = "Pick a trend and enter a brief of 10–2,000 characters. If you enter reward costs, include both amounts and use a unit cost above zero.";

export function isCampaignDraft(value: unknown): value is CampaignDraft {
  if (typeof value !== "object" || value === null) return false;
  const fields = value as Record<string, unknown>;
  return Object.keys(campaignFields).every((field) => (
    typeof fields[field] === "string" && fields[field].trim().length > 0
  ));
}
