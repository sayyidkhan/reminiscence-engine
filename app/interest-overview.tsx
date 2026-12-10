"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { interestFor, interestWindow, monthLabel, monthOffset } from "../lib/interest";
import type { CatalogueTrend } from "../lib/trend-examples";
import "./overview.css";

const count = new Intl.NumberFormat("en-SG");
const growth = new Intl.NumberFormat("en-SG", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

function HistoryStrip({ slug, end }: { slug: string; end: string }) {
  const history = interestFor(slug);
  if (!history) return <>—</>;
  const values = Array.from({ length: 12 }, (_, i) => history.months[monthOffset(end, i - 11)]);
  const highest = Math.max(1, ...values.map(v => v ?? 0));
  return <span className="ov-strip" aria-hidden="true">{values.map((v, i) => <i key={i} style={{ height: v === undefined ? 0 : Math.max(2, v / highest * 30) }} />)}</span>;
}

export function InterestOverview({ trends }: { trends: CatalogueTrend[] }) {
  const query = useSearchParams();
  const months = Number(query.get("months"));
  const length = [1, 3, 6, 12].includes(months) ? months : 3;
  const sort = query.get("rank") === "views" ? "views" : "change";
  const through = query.get("through") ?? "";

  function filter(field: string, value: string) {
    const next = new URLSearchParams(query.toString());
    next.set(field, value);
    window.history.replaceState(null, "", "?" + next);
  }

  const observed = trends.flatMap(t => Object.keys(interestFor(t.slug)?.months ?? {})).sort();
  const latest = observed.at(-1);
  if (!latest) return <section className="archive-shell overview" id="overview"><h1>Nostalgia overview</h1><p>No monthly observations are available for this catalogue.</p></section>;
  const end = /^\d{4}-(0[1-9]|1[0-2])$/.test(through) && through >= observed[0] && through <= latest ? through : latest;
  const rows = trends.map(trend => ({ trend, ...interestWindow(interestFor(trend.slug)?.months ?? {}, end, length) }));
  rows.sort((a, b) => (b[sort === "views" ? "views" : "change"] ?? -Infinity) - (a[sort === "views" ? "views" : "change"] ?? -Infinity) || a.trend.name.localeCompare(b.trend.name));
  const measured = rows.filter(r => r.views !== null);
  const total = measured.reduce((sum, r) => sum + (r.views ?? 0), 0);
  const comparable = rows.filter(r => r.change !== null);
  const start = monthOffset(end, 1 - length);
  const period = monthLabel(start) + (length > 1 ? " – " + monthLabel(end) : "");
  return (
    <section className="archive-shell overview" id="overview" aria-labelledby="overview-title">
      <div className="ov-head">
        <div><p className="ov-label">Worldwide · English Wikipedia</p><h1 id="overview-title">Nostalgia overview<span>.</span></h1></div>
        <div className="ov-dates"><label className="ov-filter">Through month<input type="month" min={observed[0]} max={latest} value={end} onChange={e => filter("through", e.target.value)} /></label>
        <label className="ov-filter">Reporting window<select value={length} onChange={e => filter("months", e.target.value)}>
          {[1, 3, 6, 12].map(n => <option key={n} value={n}>{n} {n === 1 ? "month" : "months"}</option>)}
        </select></label></div>
      </div>
      <div className="ov-metrics">
        <div><span>Article pageviews</span><strong>{measured.length ? count.format(total) : "—"}</strong><small>{period} · {measured.length} complete series</small></div>
        <div><span>Trends gaining attention</span><strong>{comparable.length ? comparable.filter(r => r.change! > 0).length : "—"} <i>/ {comparable.length}</i></strong><small>Compared with the same months last year</small></div>
        <div className="ov-feature"><span>Most viewed trend</span><strong>{measured.slice().sort((a,b) => b.views! - a.views!)[0]?.trend.name ?? "—"}</strong><small>Across the tracked catalogue</small></div>
      </div>
      <div className="ov-table-head"><div><h2>Trend discovery</h2><p>Compare trends below or <Link href="/archive">browse the visual archive</Link>.</p></div>
        <label className="ov-filter">Rank by<select value={sort} onChange={e => filter("rank", e.target.value)}><option value="change">Year-over-year change</option><option value="views">Pageviews</option></select></label>
      </div>
      <div className="ov-scroll"><table><thead><tr><th>Trend</th><th className="ov-history">12-month history</th><th>Pageviews</th><th>Previous year</th><th>Change</th></tr></thead><tbody>
        {rows.map(({ trend, views, previous, change }) => <tr key={trend.slug}>
          <th scope="row"><Link href={`/analytics/${encodeURIComponent(trend.slug)}?through=${end}&months=${length}&rank=${sort}`}>{trend.name} →</Link><small>{trend.era_year}</small></th>
          <td className="ov-history"><HistoryStrip slug={trend.slug} end={end} /></td>
          <td>{views === null ? "—" : count.format(views)}</td><td>{previous === null ? "—" : count.format(previous)}</td>
          <td><span className="ov-change" data-gain={change !== null && change > 0}>{change === null ? "—" : growth.format(change)}</span></td>
        </tr>)}
      </tbody></table></div>
      <details className="ov-evidence"><summary>Data sources and coverage</summary>
        <p>The catalogue covers {observed.length.toLocaleString("en-SG")} observed article-months, from {monthLabel(observed[0])} through {monthLabel(latest)}. Each trend report links to its Wikimedia series and, where available, a dated Singapore source.</p>
        <a href="/analytics/data.csv" download>Download the monthly pageviews (CSV)</a>
      </details>
      <p className="ov-note">Pageviews measure global article attention. Merchant visits and sales appear in your season reports. A dash marks an unavailable comparison or an incomplete window.</p>
    </section>
  );
}
