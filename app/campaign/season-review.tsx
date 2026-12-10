"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { campaignFields, type CampaignDraft } from "../../supabase/functions/_shared/campaign";
import { cents, launchSeason, singaporeDate, type BusinessBrief } from "../../lib/seasons";
import styles from "./campaign.module.css";

type Props = { brief: BusinessBrief; trend: { slug: string; name: string }; draft: CampaignDraft; source: string; evidence?: { description: string; source: string } };

export function SeasonReview({ brief, trend, draft, source, evidence }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [budget, setBudget] = useState(brief.budget);
  const [unit, setUnit] = useState(brief.unitCost);
  const [start, setStart] = useState(singaporeDate);
  const cap = budget && cents(unit) > 0 ? Math.floor(cents(budget) / cents(unit)) : null;
  async function launch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const plan = { ...draft };
    for (const field of Object.keys(plan) as (keyof CampaignDraft)[]) {
      plan[field] = get(field);
      if (!plan[field]) { setError("Complete each part of the season plan."); return; }
    }
    setError(""); setBusy(true);
    try {
      const id = crypto.randomUUID();
      await launchSeason({ id, evidence, trendSlug: trend.slug, trendName: trend.name, brief: { ...brief, budget, unitCost: unit }, draft: plan,
        start, end: get("end"), budgetCents: cents(budget), unitCents: cents(unit), margin: Number(get("margin")),
        baselineVisits: Number(get("baselineVisits")), baselineSalesCents: cents(get("baselineSales")), days: {} });
      router.push("/seasons?id=" + id);
    } catch { setBusy(false); setError("Could not save this season in this browser. Your plan is still here."); }
  }
  return <section id="season-review" className={styles.draft} aria-labelledby="review-title">
    <p className="brand">{source} · {trend.name}</p><h2 id="review-title" tabIndex={-1}>Review your season</h2>
    <p>{brief.business} · {brief.audience}</p><p>{brief.brief}</p>
    <form className={styles.form} onSubmit={launch}><fieldset disabled={busy}>
      {Object.entries(campaignFields).map(([field, label]) => <label key={field}>{label}
        <textarea name={field} required maxLength={4000} rows={field === "title" ? 1 : 2} defaultValue={draft[field as keyof CampaignDraft]} />
      </label>)}
      <div className={styles.amounts}>
        <label>Start date<input type="date" name="start" required value={start} onChange={e => setStart(e.target.value)} /></label>
        <label>End date<input type="date" name="end" required min={start} defaultValue={start} /></label>
        <label>Reward budget (S$)<input type="number" required min="0" max="9999999.99" step=".01" value={budget} onChange={e => setBudget(e.target.value)} /></label>
        <label>Cost per reward (S$)<input type="number" required min=".01" max="9999999.99" step=".01" value={unit} onChange={e => setUnit(e.target.value)} /></label>
      </div>
      {cap !== null && <p className={styles.hint}>Redemption cap · {cap.toLocaleString("en-SG")} rewards</p>}
      <h3>Set a trading baseline</h3><p className={styles.hint}>Use daily averages from comparable weekdays and opening hours before the campaign. The report compares each logged day with these values.</p>
      <div className={styles.amounts}>
        <label>Typical daily visits<input name="baselineVisits" type="number" required min="0" max="10000000" step=".01" /></label>
        <label>Typical daily sales (S$)<input name="baselineSales" type="number" required min="0" max="9999999.99" step=".01" /></label>
        <label>Gross margin before campaign costs (%)<input name="margin" type="number" required min="0" max="100" step=".01" /></label>
      </div>
      <p className={styles.hint}>Approval saves this plan and opens its report on this browser. Use the promotion copy to announce it in-store.</p>
      <button type="submit">{busy ? "Launching…" : "Approve and launch season"}</button>
    </fieldset>{error && <p role="alert">{error}</p>}</form>
  </section>;
}
