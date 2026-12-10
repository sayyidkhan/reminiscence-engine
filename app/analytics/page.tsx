import type { Metadata } from "next";
import { readCatalogue } from "../../lib/trends";
import { InterestOverview } from "../interest-overview";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Trend analytics | Reminiscence Engine" };

export default async function AnalyticsPage() {
  const { trends } = await readCatalogue();
  return <main className="archive-main"><InterestOverview trends={trends} /></main>;
}
