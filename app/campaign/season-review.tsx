"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { campaignFields, type CampaignDraft } from "../../supabase/functions/_shared/campaign";
import { cents, launchSeason, singaporeDate, type BusinessBrief, type Season } from "../../lib/seasons";
import styles from "./campaign.module.css";

type Props = { brief: BusinessBrief; trend: { slug: string; name: string }; draft: CampaignDraft; source: string; evidence?: Season["evidence"] };

export function SeasonReview({ brief, trend, draft, source, evidence }: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState(draft);
  const [editing, setEditing] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [budget, setBudget] = useState(brief.budget);
  const [unit, setUnit] = useState(brief.unitCost);
  const [start, setStart] = useState(singaporeDate);
  const cap = budget && cents(unit) > 0 ? Math.floor(cents(budget) / cents(unit)) : null;
  function validatePlan() {
    const valid = Object.values(plan).every(value => value.trim().length > 0);
    if (!valid) {
      setError("Fill in each part of the campaign before continuing.");
      setTracking(false);
      setEditing(true);
    }
    return valid;
  }
  async function launch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !tracking || !validatePlan()) return;
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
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
    <p className="brand">{source} · {trend.name}</p><h2 id="review-title" tabIndex={-1}>Review your campaign</h2>
    <p>{brief.business} · {brief.audience}</p><p>{brief.brief}</p>
    <form className={styles.form} onSubmit={launch}><fieldset disabled={busy}>
      {!tracking && <>
        {editing ? Object.entries(campaignFields).map(([field, label]) => <label key={field}>{label}
          <textarea required maxLength={4000} rows={field === "title" ? 1 : 2} value={plan[field as keyof CampaignDraft]}
            onChange={e => setPlan({ ...plan, [field]: e.target.value })} />
        </label>) : <>
          <h3>{plan.title}</h3>
          <dl className={styles.planSummary}>
            <div><dt>What customers do</dt><dd>{plan.challenge}</dd></div>
            <div><dt>What they get</dt><dd>{plan.reward}</dd></div>
          </dl>
          <details><summary>See schedule, promotion and measurement</summary><dl className={styles.planSummary}>
            {(["theme","season","promotion","measurement"] as const).map(key => <div key={key}><dt>{campaignFields[key]}</dt><dd>{plan[key]}</dd></div>)}
          </dl></details>
        </>}
        <div className={styles.actions}><button type="button" onClick={() => {
          if (!validatePlan()) return;
          setError(""); setEditing(false); setTracking(true);
        }}>Set up this campaign →</button>
        <button type="button" onClick={() => {
          if (editing && !validatePlan()) return;
          setError(""); setEditing(!editing);
        }}>{editing ? "Preview edits" : "Edit campaign details"}</button></div>
      </>}
      <fieldset hidden={!tracking} disabled={!tracking || busy} className={styles.setup}>
      <button type="button" className={styles.backButton} onClick={() => { setTracking(false); setError(""); }}>← Back to plan</button>
      <h3>Dates and rewards</h3>
      <div className={styles.amounts}>
        <label>Start date<input type="date" name="start" required value={start} onChange={e => setStart(e.target.value)} /></label>
        <label>End date<input type="date" name="end" required min={start} defaultValue={start} /></label>
        <label>Reward budget (S$)<input type="number" required min="0" max="9999999.99" step=".01" value={budget} onChange={e => setBudget(e.target.value)} /></label>
        <label>Cost per reward (S$)<input type="number" required min=".01" max="9999999.99" step=".01" value={unit} onChange={e => setUnit(e.target.value)} /></label>
      </div>
      {cap !== null && <p className={styles.hint}>Redemption cap · {cap.toLocaleString("en-SG")} rewards</p>}
      <h3>What does a normal day look like?</h3><p className={styles.hint}>Enter averages from similar days before the campaign. We’ll use them to show what changed.</p>
      <div className={styles.amounts}>
        <label>Typical daily visits<input name="baselineVisits" type="number" required min="0" max="10000000" step=".01" /></label>
        <label>Typical daily sales (S$)<input name="baselineSales" type="number" required min="0" max="9999999.99" step=".01" /></label>
        <label>Gross margin before campaign costs (%)<input name="margin" type="number" required min="0" max="100" step=".01" /></label>
      </div>
      <p className={styles.hint}>Launch saves the campaign in this browser and opens its daily report. You announce the promotion in-store.</p>
      <button type="submit">{busy ? "Launching…" : "Approve and launch campaign"}</button>
      </fieldset>
    </fieldset>{error && <p role="alert">{error}</p>}</form>
  </section>;
}
