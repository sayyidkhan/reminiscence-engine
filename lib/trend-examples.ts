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
  scores: readonly number[];
  campaign: string;
  format: string;
  reward: string;
  art: "bottle" | "mannequin" | "spinner";
  tapeTitle: string;
};

export const exampleYears = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;

export const trendExamples = new Map<string, TrendExample>([
  ["bottle-flip-challenge", {
    scores: [4, 96, 41, 24, 12, 15, 10, 17, 22, 34, 51, 68],
    campaign: "Flip It Like It’s 2016",
    format: "Run a tabletop bottle-flip challenge during quieter weekday evenings.",
    reward: "Offer a free meal to eligible winners within a preset campaign budget.",
    art: "bottle",
    tapeTitle: "BOTTLE FLIP",
  }],
  ["mannequin-challenge", {
    scores: [3, 98, 40, 18, 14, 9, 15, 12, 19, 29, 41, 57],
    campaign: "Freeze Frame Friday",
    format: "Invite groups to stage a freeze-frame scene and record a short clip.",
    reward: "Offer a shareable side dish to eligible participating groups.",
    art: "mannequin",
    tapeTitle: "FREEZE FRAME",
  }],
  ["fidget-spinners", {
    scores: [3, 8, 99, 39, 23, 18, 13, 20, 18, 33, 46, 63],
    campaign: "The Spin-Off",
    format: "Host a timed spinner challenge with a weekly in-store leaderboard.",
    reward: "Offer an eligible weekly winner a store voucher within a preset budget.",
    art: "spinner",
    tapeTitle: "FIDGET SPINNERS",
  }],
]);
