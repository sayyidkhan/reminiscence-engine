"use client";

import { useEffect, useState, type FormEvent } from "react";
import { briefLimit, isCampaignDraft, type CampaignDraft } from "../../supabase/functions/_shared/campaign";
import { evidenceFor } from "../../lib/interest";
import { trendExamples } from "../../lib/trend-examples";
import { readSeasons, type BusinessBrief, type Season } from "../../lib/seasons";
import { SeasonReview } from "./season-review";
import styles from "./campaign.module.css";

type Trend = { slug: string; name: string; era_year: number; description: string };
type Review = { trend: Trend; brief: BusinessBrief; draft: CampaignDraft; source: string; evidence?: ReturnType<typeof evidenceFor> };
const blank = { business: "", audience: "", brief: "", budget: "", unitCost: "" };

export function CampaignForm({ trends, selectedTrend, generationSlugs, repeatId, through, months }: {
  trends: Trend[]; selectedTrend?: string; generationSlugs: string[]; repeatId?: string; through?: string; months?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [previous, setPrevious] = useState<Season>();
  const [slug, setSlug] = useState(trends.find(t => t.slug === selectedTrend)?.slug ?? "");
  const evidence = evidenceFor(slug, through, months);
  const local = evidence?.local;
  const localNote = local ? `Singapore, ${local.year} · ${local.kind}. ${local.observation}` : "";
  const profile = previous?.brief ?? blank;
  const [loading, setLoading] = useState(!!repeatId);
  useEffect(() => {
    if (!repeatId) return;
    let active = true;
    readSeasons().then(seasons => {
      const prior = seasons.find(s => s.id === repeatId);
      if (active && prior) setPrevious(prior);
    }).catch(() => { if (active) setError("Could not read your previous brief. You can enter it below."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [repeatId]);
  useEffect(() => {
    if (review) document.getElementById("review-title")?.focus();
  }, [review]);

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? "").trim();
    const trend = trends.find(t => t.slug === get("trendSlug"));
    if (!trend) return;
    const brief = { business: get("business"), audience: get("audience"), brief: get("brief"), budget: get("budget"), unitCost: get("unitCost") };
    setError("");
    if (!brief.business || !brief.audience || brief.brief.length < 10) { setError("Enter your business, audience and an objective of at least 10 characters."); return; }
    if (Boolean(brief.budget) !== Boolean(brief.unitCost)) { setError("Enter both reward amounts or leave both blank."); return; }
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    if (submitter?.value !== "ai") {
      if (previous?.trendSlug === trend.slug) {
        setReview({ evidence, brief, trend, draft: previous.draft, source: "Previous season plan" });
        return;
      }
      const example = trendExamples.get(trend.slug);
      const draft: CampaignDraft = {
        title: example?.campaign ?? trend.name + " season", theme: trend.name + " for " + brief.audience + " at " + brief.business + ".",
        challenge: example?.format ?? trend.description, reward: example?.reward ?? "Choose an in-store reward within the redemption cap.",
        season: "Run the challenge during the selected trading dates. Allow one attempt per visitor per day while rewards last.",
        promotion: "Join us at " + brief.business + " for " + (example?.campaign ?? trend.name) + ". Ask the team to take part.",
        measurement: "Record visits, participants, redemptions, sales and campaign costs at the end of each trading day.",
      };
      setReview({ evidence, brief, trend, draft, source: "Catalogue template" }); return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/campaign", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trendSlug: trend.slug, brief: [brief.business, brief.audience, brief.brief, evidence?.description, localNote].filter(Boolean).join("\n"), budget: brief.budget, unitCost: brief.unitCost }) });
      const data = await response.json();
      if (!response.ok || !isCampaignDraft(data.draft)) { setError(data.error ?? "Could not generate this draft. Try again or use the template."); return; }
      setReview({ evidence, brief, trend, draft: data.draft, source: "AI draft" });
    } catch { setError("Could not reach the draft service. Try again or use the template."); }
    finally { setBusy(false); }
  }
  if (loading) return <p role="status">Loading your brief…</p>;
  return <>
    <form className={styles.form} onSubmit={prepare} onChange={() => { setReview(null); setError(""); }}>
      <fieldset disabled={busy}>
        <div className={styles.amounts}>
          <label>Business<input name="business" required maxLength={120} defaultValue={profile.business} placeholder="Tiong Bahru café" /></label>
          <label>Target audience<input name="audience" required maxLength={120} defaultValue={profile.audience} placeholder="Students on school holidays" /></label>
        </div>
        <label>Campaign objective<textarea name="brief" rows={2} required minLength={10} maxLength={briefLimit - 244 - (evidence?.description.length ?? 0) - localNote.length} defaultValue={profile.brief} placeholder="Bring more students in during quiet weekday afternoons." /></label>
        <label>Trend<select name="trendSlug" required value={slug} onChange={e => setSlug(e.target.value)}>
          <option value="" disabled>Select a trend</option>{trends.map(t => <option key={t.slug} value={t.slug}>{t.name} ({t.era_year})</option>)}
        </select></label>
        {evidence && <p className={styles.hint}>{evidence.description}. <a href={evidence.source}>View source</a></p>}
        {local && <p className={styles.hint}>{localNote} <a href={local.url}>{local.publisher}</a></p>}
        <div className={styles.amounts}>
          <label>Reward budget (S$)<input name="budget" type="number" min="0" max="9999999.99" step=".01" defaultValue={profile.budget} /></label>
          <label>Cost per reward (S$)<input name="unitCost" type="number" min=".01" max="9999999.99" step=".01" defaultValue={profile.unitCost} /></label>
        </div>
        <p className={styles.hint}>Enter both reward amounts now or set them before launch.</p>
        <div className={styles.actions}><button type="submit" value="template">{previous?.trendSlug === slug ? "Use previous season plan" : "Use campaign template"}</button>
          {generationSlugs.includes(slug) && <button type="submit" value="ai">{busy ? "Drafting…" : "Generate AI draft"}</button>}</div>
      </fieldset>
    </form>
    {error && <p role="alert" className="notice">{error}</p>}
    {review && <SeasonReview key={JSON.stringify(review)} {...review} />}
  </>;
}
