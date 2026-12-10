import type { Metadata } from "next";
import { readCatalogue } from "../../lib/trends";
import { CampaignForm } from "./campaign-form";
import styles from "./campaign.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Draft a campaign | Reminiscence Engine",
};

export default async function CampaignPage({ searchParams }: {
  searchParams: Promise<{ trend?: string | string[]; repeat?: string; through?: string; months?: string }>;
}) {
  const [{ trend, repeat, through, months }, { trends, generationSlugs }] = await Promise.all([searchParams, readCatalogue()]);

  return (
    <main className={styles.page}>
      <header>
        <a className={styles.backLink} href="/archive"><span aria-hidden="true">←</span> Back to archive</a>
        <h1>Draft a campaign</h1>
        <p className="intro">Pick a throwback trend and tell us what you want the campaign to achieve.</p>
      </header>
      {trends.length > 0 ? (
        <CampaignForm key={repeat ?? "new"} trends={trends} repeatId={repeat} through={typeof through === "string" ? through : undefined} months={Number(months)} generationSlugs={process.env.CAMPAIGN_FUNCTION_TOKEN ? generationSlugs : []} selectedTrend={typeof trend === "string" ? trend : undefined} />
      ) : (
        <p className="notice">
          Add a trend to the catalogue to get started.
        </p>
      )}
    </main>
  );
}
