"use client";

import { useState } from "react";
import type { CatalogueTrend } from "../lib/trend-examples";
import { TrendAnalytics } from "./trend-analytics";
import { VhsTimeline } from "./vhs-timeline";

export function ArchiveExplorer({ trends, source }: { trends: CatalogueTrend[]; source: string }) {
  const [selectedSlug, setSelectedSlug] = useState(trends[0]?.slug);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = trends.filter(trend => (trend.name + " " + trend.era_year).toLowerCase().includes(query));
  const selected = matches.find(trend => trend.slug === selectedSlug) ?? matches[0];

  return (
    <>
      <VhsTimeline search={search} onSearch={setSearch} trends={matches} selectedSlug={selected?.slug} onSelect={setSelectedSlug} source={source} />
      <TrendAnalytics selected={selected} trends={trends} />
    </>
  );
}
