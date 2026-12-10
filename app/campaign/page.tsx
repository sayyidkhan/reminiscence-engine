import { PageLink } from "../page-transition";
import type { Metadata } from "next";
import { readTrends } from "../../lib/trends";
import { exampleTrends } from "../../lib/trend-examples";
import { CampaignForm } from "./campaign-form";
import styles from "./campaign.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft a campaign | Reminiscence Engine",
};

export default async function CampaignPage({ searchParams }: {
  searchParams: Promise<{ trend?: string | string[]; repeat?: string; through?: string; months?: string }>;
}) {
  const [{ trend, repeat, through, months }, catalogue] = await Promise.all([searchParams, readTrends()]);

  const trends = catalogue.status === "connected" ? catalogue.trends : exampleTrends;
  return (
    <main className={styles.page}>
      <header>
        <PageLink className={`brand ${styles.brandLink}`} href="/">
          <img src="/cassette-ghost.svg" alt="" width="28" height="28" />
          Reminiscence Engine
        </PageLink>
        <h1>Draft a campaign</h1>
        <p className="intro">Pick a throwback trend and tell us what you want the campaign to achieve.</p>
      </header>
      {trends.length > 0 ? (
        <CampaignForm key={repeat ?? "new"} trends={trends} repeatId={repeat} through={typeof through === "string" ? through : undefined} months={Number(months)} canGenerate={catalogue.status === "connected" && !!process.env.CAMPAIGN_FUNCTION_TOKEN} selectedTrend={typeof trend === "string" ? trend : undefined} />
      ) : (
        <p className="notice">
          Add a trend to the catalogue to get started.
        </p>
      )}
    </main>
  );
}
