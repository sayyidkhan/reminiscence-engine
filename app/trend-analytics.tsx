"use client";

import Link from "next/link";
import { PageLink } from "./page-transition";
import { useState } from "react";
import { interestFor, interestSummary, monthLabel, monthOffset } from "../lib/interest";
import { research } from "../lib/trend-research";
import { trendExamples, type CatalogueTrend } from "../lib/trend-examples";
import "./trend-analytics.css";

type ReportWindow = { end: string; length: number };
type History = NonNullable<ReturnType<typeof interestFor>>;
const number = new Intl.NumberFormat("en-SG");
const percent = new Intl.NumberFormat("en-SG", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
const ranges = [{ label: "All time", months: 0 }, { label: "5 years", months: 60 }, { label: "12 months", months: 12 }];

function AnalyticsReport({ trend, history, trends, period }: { period?: ReportWindow; trend: CatalogueTrend; history: History; trends: CatalogueTrend[] }) {
  const [range, setRange] = useState(period ? -1 : 0);
  const [comparison, setComparison] = useState("");
  const [cursor, setCursor] = useState("");
  const candidates = trends.filter(item => item.slug !== trend.slug && interestFor(item.slug));
  const other = candidates.find(item => item.slug === comparison);
  const second = other && interestFor(other.slug);
  const summary = interestSummary(history);
  const sources = [{ name: trend.name, history }, ...(other && second ? [{ name: other.name, history: second }] : [])];
  const observed = sources.flatMap(item => Object.keys(item.history.months)).sort();
  const reportWindow = range === -1 ? period : undefined;
  const end = reportWindow?.end ?? observed[observed.length - 1];
  const start = reportWindow ? monthOffset(end, 1 - reportWindow.length) : range ? [observed[0], monthOffset(end, 1 - range)].sort()[1] : observed[0];
  const months: string[] = [];
  for (let date = start; date <= end; date = monthOffset(date, 1)) months.push(date);
  const ceiling = Math.max(1, ...sources.flatMap(item => months.map(month => item.history.months[month] ?? 0)));
  const active = months.includes(cursor) ? cursor : end;
  const spacing = Math.max(1, months.length - 1);
  const x = (i: number) => months.length === 1 ? 300 : 2 + i / spacing * 596;
  const y = (views: number) => 144 - views / ceiling * 138;

  function line(series: History) {
    return months.map((month, i) => {
      const value = series.months[month];
      if (value === undefined) return "";
      const command = i === 0 || series.months[months[i - 1]] === undefined ? "M" : "L";
      return command + x(i) + "," + y(value);
    }).join(" ");
  }

  return (
    <div className="ga-report">
      <div className="ga-controls">
        <p className="ga-eyebrow">Trend analytics</p>
        <h1 id="analytics-heading">Interest in <em>{trend.name}.</em></h1>
        <dl className="ga-facts">
          <div><dt>Peak month</dt><dd>{monthLabel(summary.peak[0])} · {number.format(summary.peak[1])} views</dd></div>
          {summary.quiet && <div><dt>Quietest month after peak</dt><dd>{monthLabel(summary.quiet[0])} · {number.format(summary.quiet[1])} views</dd></div>}
          <div><dt>{monthLabel(summary.latest)} vs a year earlier</dt><dd>{summary.change === null ? "Comparison unavailable" : percent.format(summary.change)}</dd></div>
        </dl>
        {candidates.length > 0 && <label className="ga-compare">Compare with
          <select value={comparison} onChange={event => setComparison(event.target.value)}>
            <option value="">No comparison</option>
            {candidates.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>}
      </div>
      <div className="ga-display">
        <figure className="ga-chart">
          <figcaption>
            <div className="ga-chart-meta"><span>Monthly pageviews</span><span>English Wikipedia · Worldwide</span></div>
            <strong className="ga-month">{monthLabel(active)}</strong>
            <div className="ga-legend">
              {sources.map(item => <span key={item.name}><i aria-hidden="true" />{item.name} <b>{item.history.months[active] === undefined ? "No data" : number.format(item.history.months[active])}</b></span>)}
            </div>
          </figcaption>
          <div className="ga-ranges" role="group" aria-label="Chart date range">
            {(period ? [{ label: "Report window", months: -1 }, ...ranges] : ranges).map(item => <button key={item.label} type="button" aria-pressed={range === item.months} onClick={() => { setRange(item.months); setCursor(""); }}>{item.label}</button>)}
          </div>
          <div className="ga-graph">
            <div className="ga-axis"><span>{number.format(ceiling)}</span><span>0</span></div>
            <svg viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="Monthly pageviews over time" onPointerMove={event => {
              const box = event.currentTarget.getBoundingClientRect();
              const index = Math.round((event.clientX - box.left) / box.width * spacing);
              setCursor(months[Math.min(months.length - 1, Math.max(0, index))]);
            }}>
              {[6, 75, 144].map(tick => <line key={tick} x1="0" x2="600" y1={tick} y2={tick} className="ga-gridline" />)}
              {sources.map(item => <path key={item.name} d={line(item.history)} />)}
              {months.length === 1 && sources.map((item,i) => item.history.months[end] !== undefined && <circle key={item.name} cx={x(0)} cy={y(item.history.months[end])} r={3} fill={i ? "#ffca83" : "white"} />)}
              <line x1={x(months.indexOf(active))} x2={x(months.indexOf(active))} y1="5" y2="145" className="ga-cursor" />
            </svg>
          </div>
          <div className="ga-axis-dates"><span>{monthLabel(start)}</span><span>{monthLabel(end)}</span></div>
          <input type="range" min={0} max={months.length - 1} value={months.indexOf(active)} aria-label="Inspect month" aria-valuetext={monthLabel(active)}
            onChange={event => setCursor(months[Number(event.target.value)])} />
        </figure>
        <p className="ga-source">Monthly observations through {monthLabel(end)}. {sources.map((item, i) => <span key={item.name}>{i > 0 && " · "}<a href={item.history.source}>{item.name} source</a></span>)}</p>
        <details className="ga-data">
          <summary>View chart data</summary>
          <div className="ga-scroll"><table>
            <caption>Monthly Wikipedia pageviews</caption>
            <thead><tr><th scope="col">Month</th>{sources.map(item => <th key={item.name} scope="col">{item.name}</th>)}</tr></thead>
            <tbody>{months.slice().reverse().map(month => <tr key={month}><th scope="row">{monthLabel(month)}</th>{sources.map(item => <td key={item.name}>{item.history.months[month] === undefined ? "No data" : number.format(item.history.months[month])}</td>)}</tr>)}</tbody>
          </table></div>
        </details>
      </div>
    </div>
  );
}

export function TrendAnalytics({ selected, trends, period, overviewHref }: { overviewHref: string; period?: ReportWindow; selected?: CatalogueTrend; trends: CatalogueTrend[] }) {
  const example = selected && trendExamples.get(selected.slug);
  const topic = selected && research.get(selected.slug);
  const history = selected && interestFor(selected.slug);
  return (
    <section id="analytics" className="growth-analytics" aria-labelledby="analytics-heading">
      <div className="archive-shell" id="trend-analytics">
        <Link className="ga-back" href={overviewHref}>← All trends</Link>
        {history && selected ? (
          <AnalyticsReport key={[selected.slug, period?.end, period?.length].join("/")} period={period} trend={selected} history={history} trends={trends} />
        ) : (
          <div className="ga-fallback">
            <h1 id="analytics-heading">Trend analytics</h1>
            <p>{selected ? "Interest history is unavailable for " + selected.name + "." : "Choose an archive trend to explore its history."}</p>
          </div>
        )}
        {topic && <section className="ga-local">
          <p className="ga-eyebrow">Singapore · {topic.local.year}</p>
          <h2>{topic.local.kind}</h2>
          <p>{topic.local.observation} <a href={topic.local.url}>{topic.local.publisher}</a></p>
          <small>The chart tracks worldwide readership of the {topic.article.replaceAll("_", " ")} article. This Singapore source documents the historical local context.</small>
        </section>}
        {selected && (
          <aside className="ga-campaign" aria-label="Campaign idea">
            <div>
              <p className="ga-eyebrow">{example ? "Example campaign" : "From the catalogue"}</p>
              <h3>{example?.campaign ?? selected.name}</h3>
              <p>{selected.description}</p>
              {example && <details><summary>Challenge and reward</summary><dl><dt>Challenge</dt><dd>{example.format}</dd><dt>Reward</dt><dd>{example.reward}</dd></dl></details>}
            </div>
            <PageLink href={"/campaign?trend=" + encodeURIComponent(selected.slug) + (period ? "&through=" + period.end + "&months=" + period.length : "")}>Draft a campaign <span aria-hidden="true">↗</span></PageLink>
          </aside>
        )}
      </div>
    </section>
  );
}
