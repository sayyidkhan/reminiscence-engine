"use client";

import { useState, type FormEvent } from "react";
import { briefLimit, campaignFields, type CampaignResult } from "../../supabase/functions/_shared/campaign";
import styles from "./campaign.module.css";

type Trend = { slug: string; name: string; era_year: number };

export function CampaignForm({ trends, selectedTrend }: { trends: Trend[]; selectedTrend?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CampaignResult | null>(null);
  const initialTrend = trends.find((trend) => trend.slug === selectedTrend)?.slug ?? "";

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.error === "string" ? data.error : "Could not generate a draft. Try again.");
        return;
      }
      setResult(data);
    } catch {
      setError("Could not generate a draft. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form className={styles.form} onSubmit={generate}>
        <fieldset disabled={busy}>
          <label>
            Trend
            <select name="trendSlug" required defaultValue={initialTrend}>
              <option value="" disabled>Select a trend</option>
              {trends.map((trend) => (
                <option key={trend.slug} value={trend.slug}>{trend.name} ({trend.era_year})</option>
              ))}
            </select>
          </label>
          <label>
            Business brief
            <textarea
              name="brief"
              rows={5}
              required
              minLength={10}
              maxLength={briefLimit}
              placeholder="A café in Tiong Bahru wants more weekday afternoon visits from students during the school holidays."
            />
          </label>
          <p className={styles.hint}>Add both reward amounts to calculate a redemption cap.</p>
          <div className={styles.amounts}>
            <label>Reward budget (S$)<input name="budget" type="number" min="0" max="9999999.99" step="0.01" /></label>
            <label>Cost per reward (S$)<input name="unitCost" type="number" min="0.01" max="9999999.99" step="0.01" /></label>
          </div>
          <button type="submit">{busy ? "Drafting…" : "Generate draft"}</button>
        </fieldset>
      </form>
      {busy && <p role="status">Drafting your campaign…</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      {result && (
        <section className={styles.draft} aria-label="Campaign draft" aria-live="polite">
          <p className="brand">Campaign draft</p>
          <h2>{result.draft.title}</h2>
          <dl>
            {Object.entries(campaignFields).filter(([key]) => key !== "title").map(([key, label]) => (
              <div key={key}>
                <dt>{label}</dt>
                <dd>{result.draft[key as keyof CampaignResult["draft"]]}</dd>
              </div>
            ))}
            {result.maxRewards !== null && <div>
              <dt>Redemption cap</dt>
              <dd>{result.maxRewards.toLocaleString("en-SG")} rewards within your stated budget</dd>
            </div>}
          </dl>
        </section>
      )}
    </>
  );
}
