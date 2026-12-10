export type CatalogueTrend = {
  slug: string;
  name: string;
  era_year: number;
  description: string;
};

export const exampleTrends: CatalogueTrend[] = [
  {
    slug: "bottle-flip-challenge",
    name: "Bottle Flip Challenge",
    era_year: 2016,
    description: "Land an upright bottle in a quick tabletop challenge.",
  },
  {
    slug: "mannequin-challenge",
    name: "Mannequin Challenge",
    era_year: 2016,
    description: "Freeze the scene and capture a group in mid-action.",
  },
  {
    slug: "fidget-spinners",
    name: "Fidget Spinners",
    era_year: 2017,
    description: "Bring back the pocket toy for a timed spin-off.",
  },
];

type TrendExample = {
  campaign: string;
  format: string;
  reward: string;
  art: "bottle" | "mannequin" | "spinner";
  tapeTitle: string;
};


export const trendExamples = new Map<string, TrendExample>([
  ["bottle-flip-challenge", {
    campaign: "Flip It Like It’s 2016",
    format: "Run a tabletop bottle-flip challenge during quieter weekday evenings.",
    reward: "Offer a free meal to eligible winners within a preset campaign budget.",
    art: "bottle",
    tapeTitle: "BOTTLE FLIP",
  }],
  ["mannequin-challenge", {
    campaign: "Freeze Frame Friday",
    format: "Invite groups to stage a freeze-frame scene and record a short clip.",
    reward: "Offer a shareable side dish to eligible participating groups.",
    art: "mannequin",
    tapeTitle: "FREEZE FRAME",
  }],
  ["fidget-spinners", {
    campaign: "The Spin-Off",
    format: "Host a timed spinner challenge with a weekly in-store leaderboard.",
    reward: "Offer an eligible weekly winner a store voucher within a preset budget.",
    art: "spinner",
    tapeTitle: "FIDGET SPINNERS",
  }],
]);
