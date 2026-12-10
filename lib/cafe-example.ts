import type { AssistantDraft } from "./assistant-types";
import { evidenceFor } from "./interest";

const slug = "bottle-flip-challenge";

export const cafeExample: AssistantDraft = {
  trend: { slug, name: "Bottle Flip Challenge" },
  brief: { business: "Neighbourhood café", audience: "Students", brief: "Bring students in on quiet weekday afternoons.", budget: "120", unitCost: "3" },
  draft: {
    title: "Flip for a snack",
    theme: "A café brings back the 2016 bottle flip for students after class.",
    challenge: "Visit on a weekday afternoon and try to land a bottle upright on the counter. One attempt per visitor per day.",
    reward: "Land the flip and get a snack. At S$3 per snack, the S$120 reward budget covers up to 40 winners.",
    season: "Run on weekday afternoons for one week. Stop awarding snacks when the 40 rewards are claimed.",
    promotion: "After class? Drop in, land a bottle flip and win a snack while rewards last.",
    measurement: "Count afternoon visits, sales and snacks redeemed. Compare with the same weekday afternoons before the promotion.",
  },
  evidence: evidenceFor(slug),
};
