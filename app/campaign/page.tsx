import { PageLink } from "../page-transition";
import type { Metadata } from "next";
import { readTrends } from "../../lib/trends";
import { CampaignForm } from "./campaign-form";
import styles from "./campaign.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft a campaign | Reminiscence Engine",
};

export default async function CampaignPage({ searchParams }: {
  searchParams: Promise<{ trend?: string | string[] }>;
}) {
  const [{ trend }, catalogue] = await Promise.all([searchParams, readTrends()]);

  return (
    <main className={styles.page}>
      <header>
        <nav className={styles.navigation} aria-label="Campaign navigation">
          <PageLink className={`brand ${styles.brandLink}`} href="/">
            <img src="/cassette-ghost.svg" alt="" width="28" height="28" />
            Reminiscence Engine
          </PageLink>
          <a className={styles.backLink} href="/#timeline"><span aria-hidden="true">←</span> Back to archive</a>
        </nav>
        <h1>Draft a campaign</h1>
        <p className="intro">Pick a throwback trend and tell us what you want the campaign to achieve.</p>
      </header>
      {catalogue.status === "connected" && catalogue.trends.length > 0 ? (
        <CampaignForm trends={catalogue.trends} selectedTrend={typeof trend === "string" ? trend : undefined} />
      ) : (
        <p className="notice">
          {catalogue.status === "connected" ? "Add a trend to the catalogue to get started." : "Could not load the trend catalogue. Try again shortly."}
        </p>
      )}
    </main>
  );
}
