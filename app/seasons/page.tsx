import type { Metadata } from "next";
import { PageLink } from "../page-transition";
import { SeasonReports } from "./season-reports";
import "./reports.css";

export const metadata: Metadata = { title: "Season reports | Reminiscence Engine" };

export default async function SeasonsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <main className="season-page">
    <header><PageLink href="/" className="season-wordmark"><img src="/cassette-ghost.webp" width="32" height="34" alt="" />Reminiscence Engine</PageLink>
      <nav aria-label="Report navigation"><PageLink href="/">Trend discovery</PageLink><PageLink href="/campaign">Draft a campaign</PageLink></nav></header>
    <h1>Season reports<span>.</span></h1><p className="season-sub">Compare in-store results with your usual trading day. Seasons are saved in this browser.</p>
    <SeasonReports initialId={id} />
  </main>;
}
