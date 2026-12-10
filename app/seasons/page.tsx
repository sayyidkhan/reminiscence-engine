import type { Metadata } from "next";
import { SeasonReports } from "./season-reports";
import "./reports.css";

export const metadata: Metadata = { title: "My campaigns | Reminiscence Engine" };

export default async function SeasonsPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <main className="season-page">
    <h1>My campaigns<span>.</span></h1><p className="season-sub">Compare in-store results with your usual trading day. Seasons are saved in this browser.</p>
    <SeasonReports initialId={id} />
  </main>;
}
