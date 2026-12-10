"use client";

import { useState } from "react";
import type { CatalogueTrend } from "../lib/trend-examples";
import { InterestOverview, type ReportWindow } from "./interest-overview";
import { TrendAnalytics } from "./trend-analytics";
import { VhsTimeline } from "./vhs-timeline";

export function ArchiveExplorer({ trends, source }: { trends: CatalogueTrend[]; source: string }) {
  const [selectedSlug, setSelectedSlug] = useState(trends[0]?.slug);
  const [period, setPeriod] = useState<ReportWindow>();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = trends.filter(trend => (trend.name + " " + trend.era_year).toLowerCase().includes(query));
  const selected = matches.find(trend => trend.slug === selectedSlug) ?? matches[0];

  return (
    <>
      <InterestOverview trends={trends} inspect={(slug, window) => { setPeriod(window); setSearch(""); setSelectedSlug(slug); }} />
      <VhsTimeline search={search} onSearch={query => { setPeriod(undefined); setSearch(query); }} trends={matches} selectedSlug={selected?.slug} onSelect={slug => { setPeriod(undefined); setSelectedSlug(slug); }} source={source} />
      <TrendAnalytics period={period} selected={selected} trends={trends} />
    </>
  );
}
