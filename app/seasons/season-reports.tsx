"use client";

import { useEffect, useState, type FormEvent } from "react";
import { PageLink } from "../page-transition";
import { campaignFields } from "../../supabase/functions/_shared/campaign";
import { cents, currency, nextSeason, readSeasons, saveDay, singaporeDate, summarizeSeason, type Season } from "../../lib/seasons";

const pct = (ratio: number | null) => ratio === null ? "—" : (ratio * 100).toFixed(1) + "%";
const number = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 2 });
const signed = (value: number) => (value > 0 ? "+" : "") + number.format(value);

function DailyEntry({ season, latest, saved }: { season: Season; latest: string; saved: () => Promise<void> }) {
  const [date, setDate] = useState(latest);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const existing = season.days[date];
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setMessage(""); setError("");
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key));
    const day = { visits: Number(get("visits")), participants: Number(get("participants")), rewards: Number(get("rewards")), salesCents: cents(get("sales")), extraCostCents: cents(get("cost")) };
    if (day.participants > day.visits || day.rewards > day.participants) {
      setError("Participants must fit within visits, and redemptions within participants (one per participant)."); return;
    }
    setBusy(true);
    try { await saveDay(season.id, date, day); await saved(); setMessage("Trading day saved for " + date + "."); }
    catch { setError("Could not save or reload the report. Check browser storage and try again."); }
    finally { setBusy(false); }
  }
  return <section className="sr-panel"><h3>Log a trading day</h3>
    <p>Enter daily totals from your till and door count. Selecting a recorded date lets you update it.</p>
    <form onSubmit={submit}><fieldset disabled={busy}>
      <label>Trading date<input type="date" required min={season.start} max={latest} value={date} onChange={e => { setDate(e.target.value); setError(""); setMessage(""); }} /></label>
      <div className="sr-fields" key={date}>
        <label>Visits<input name="visits" type="number" required min="0" max="10000000" defaultValue={existing?.visits} /></label>
        <label>Participants<input name="participants" type="number" required min="0" max="10000000" defaultValue={existing?.participants} /></label>
        <label>Rewards redeemed<input name="rewards" type="number" required min="0" max="10000000" defaultValue={existing?.rewards} /></label>
        <label>Sales (S$)<input name="sales" type="number" required min="0" step=".01" max="9999999.99" defaultValue={existing && existing.salesCents / 100} /></label>
        <label>Other campaign costs (S$)<input name="cost" type="number" required min="0" step=".01" max="9999999.99" defaultValue={existing ? existing.extraCostCents / 100 : 0} /></label>
      </div>
      <button type="submit">{busy ? "Saving…" : existing ? "Update trading day" : "Save trading day"}</button>
    </fieldset>{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</form>
  </section>;
}

function Report({ season, reload }: { season: Season; reload: () => Promise<void> }) {
  const stats = summarizeSeason(season);
  const recommendation = nextSeason(season);
  const today = singaporeDate();
  const latest = today < season.end ? today : season.end;
  const show = (value: string) => stats.count ? value : "—";
  const cap = Math.floor(season.budgetCents / season.unitCents);
  return <article>
    <div className="sr-title"><div><small>{today < season.start ? "Scheduled" : today > season.end ? "Ended" : "In season"} · {season.start} – {season.end}</small>
      <h2>{season.draft.title}</h2><p>{season.brief.business} · {season.trendName}</p></div>
      <span>{stats.count} trading {stats.count === 1 ? "day" : "days"} logged</span></div>
    <div className="sr-stats">
      <div><small>Footfall</small><strong>{show(number.format(stats.visits))}</strong><span>{show(signed(stats.visitChange))} visits vs baseline</span></div>
      <div><small>Sales</small><strong>{show(currency(stats.sales))}</strong><span>{show(currency(stats.salesChange))} vs baseline</span></div>
      <div><small>Estimated incremental contribution</small><strong>{show(currency(stats.contribution))}</strong><span>After campaign costs</span></div>
      <div><small>Participation rate</small><strong>{pct(stats.participation)}</strong><span>{stats.participants} participants / {stats.visits} visits</span></div>
      <div><small>Reward spend</small><strong>{show(currency(stats.rewardCost))}</strong><span>{stats.rewards} of {cap} budgeted rewards{stats.rewards > cap && " · Over budget"}</span></div>
      <div><small>Return on campaign costs</small><strong>{pct(stats.roi)}</strong><span>{show(currency(stats.costs))} in total costs</span></div>
    </div>
    <details className="sr-details"><summary>Baseline and calculations</summary>
      <p>Daily baseline: {number.format(season.baselineVisits)} visits and {currency(season.baselineSalesCents)} in sales. Only logged days count. All amounts are in Singapore dollars.</p>
      <p>Estimated incremental contribution equals sales above baseline × {season.margin}% gross margin, less redeemed rewards at {currency(season.unitCents)} each and other campaign costs. Return divides this estimate by total campaign costs. Other changes in trading conditions can affect the comparison.</p>
    </details>
    <details className="sr-details"><summary>Approved season plan</summary><dl>
      {season.evidence && <div><dt>Trend evidence at launch</dt><dd>{season.evidence.description}. <a href={season.evidence.source}>Wikimedia source</a></dd></div>}
      {season.evidence?.local && <div><dt>Singapore evidence at launch · {season.evidence.local.year}</dt><dd>{season.evidence.local.observation} <a href={season.evidence.local.url}>{season.evidence.local.publisher}</a></dd></div>}
      <dt>Business objective</dt><dd>{season.brief.brief}</dd><dt>Audience</dt><dd>{season.brief.audience}</dd>
      {Object.entries(campaignFields).filter(([k]) => k !== "title").map(([field,label]) => <div key={field}><dt>{label}</dt><dd>{season.draft[field as keyof typeof campaignFields]}</dd></div>)}
      <dt>Reward budget</dt><dd>{currency(season.budgetCents)} · Up to {cap} rewards</dd>
    </dl></details>
    {latest >= season.start ? <DailyEntry season={season} latest={latest} saved={reload} /> : <p className="sr-panel">Daily reporting opens on {season.start}.</p>}
    {stats.count > 0 && <section className="sr-panel"><h3>Daily performance</h3><div className="sr-scroll"><table><thead><tr>{["Trading day","Visits","Participants","Redemptions","Sales","Campaign costs"].map(t => <th key={t}>{t}</th>)}</tr></thead>
      <tbody>{Object.entries(season.days).sort(([a], [b]) => b.localeCompare(a)).map(([day, row]) => <tr key={day}><th scope="row">{day}</th><td>{row.visits}</td><td>{row.participants}</td><td>{row.rewards}</td><td>{currency(row.salesCents)}</td><td>{currency(row.extraCostCents + row.rewards * season.unitCents)}</td></tr>)}</tbody>
    </table></div></section>}
    <aside className="sr-next"><h3>Next season</h3><p>{recommendation.advice}</p>
      {stats.count > 0 && <PageLink href={"/campaign?repeat=" + encodeURIComponent(season.id) + (recommendation.repeat ? "&trend=" + encodeURIComponent(season.trendSlug) : "")}>Plan the next season ↗</PageLink>}
    </aside>
  </article>;
}

export function SeasonReports({ initialId }: { initialId?: string }) {
  const [seasons, setSeasons] = useState<Season[] | null>(null);
  const [id, setId] = useState(initialId ?? "");
  const [failed, setFailed] = useState(false);
  async function reload() {
    const records = await readSeasons();
    setSeasons(records.sort((a,b) => b.start.localeCompare(a.start) || a.draft.title.localeCompare(b.draft.title)));
    setFailed(false);
  }
  useEffect(() => { void reload().catch(() => setFailed(true)); }, []);
  if (failed) return <p role="alert">Browser storage is unavailable. <button onClick={() => void reload().catch(() => setFailed(true))}>Retry</button></p>;
  if (!seasons) return <p role="status">Loading season reports…</p>;
  if (!seasons.length) return <section className="sr-panel"><h2>Your first campaign</h2><p>After you approve a campaign, it appears here. You can then record visits and sales for each day you run it.</p><PageLink href="/assistant">Plan my first campaign →</PageLink></section>;
  const season = seasons.find(s => s.id === id) ?? seasons[0];
  return <><label className="sr-select">Season<select value={season.id} onChange={e => { setId(e.target.value); window.history.replaceState(null, "", "?id=" + encodeURIComponent(e.target.value)); }}>
    {seasons.map(s => <option key={s.id} value={s.id}>{s.draft.title} · {s.start} · {s.brief.business}</option>)}</select></label>
    <Report key={season.id} season={season} reload={reload} /></>;
}
