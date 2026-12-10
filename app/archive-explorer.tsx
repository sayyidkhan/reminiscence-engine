"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { exampleYears, trendExamples } from "../lib/trend-examples";
import type { CatalogueTrend } from "../lib/trend-examples";

export function TapeCover({ trend }: { trend: CatalogueTrend }) {
  const example = trendExamples.get(trend.slug);
  return (
    <span className="tape" data-art={example?.art ?? "generic"} aria-hidden="true">
      <span className="tape-spine" />
      <span className="tape-face">
        <span className="tape-top"><b>RE / VHS</b><span>{trend.era_year}</span></span>
        <span className="tape-photo" />
        <span className="tape-title">{example?.tapeTitle ?? trend.name}</span>
        <span className="tape-footer"><span>REM / ARCHIVE</span><span>▥ ▥</span></span>
      </span>
    </span>
  );
}

type Point = { year: number; score: number };
const samplePoints = (scores: readonly number[]) => exampleYears.map((year, index) => ({
  year,
  score: scores[index],
}));

function InterestChart({ points }: { points: Point[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.scale(ratio, ratio);

      const inset = 4;
      const coordinates = points.map(({ score }, index) => ({
        x: inset + index * (width - inset * 2) / (points.length - 1),
        y: inset + (100 - score) * (height - inset * 2) / 100,
      }));
      const first = coordinates[0];
      const last = coordinates[coordinates.length - 1];

      const line = new Path2D();
      line.moveTo(first.x, first.y);
      for (const point of coordinates.slice(1)) line.lineTo(point.x, point.y);
      const area = new Path2D(line);
      area.lineTo(last.x, height);
      area.lineTo(first.x, height);
      area.closePath();

      const fill = context.createLinearGradient(0, 0, 0, height);
      fill.addColorStop(0, "#284bd849");
      fill.addColorStop(1, "#284bd804");
      context.fillStyle = fill;
      context.fill(area);

      context.strokeStyle = "#2545d0";
      context.lineWidth = 2.5;
      context.lineJoin = "round";
      context.stroke(line);

      for (const point of coordinates) {
        context.beginPath();
        context.arc(point.x, point.y, 3, 0, Math.PI * 2);
        context.fillStyle = "#2545d0";
        context.fill();
      }
    };

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, [points]);

  return (
    <>
      <div className="interest-chart" aria-hidden="true">
        <div className="chart-y-labels">
          {[100, 75, 50, 25, 0].map((label) => <span key={label}>{label}</span>)}
        </div>
        <div className="chart-plot">
          <div className="chart-grid"><i /><i /><i /><i /><i /></div>
          <canvas ref={canvasRef} />
          <div className="chart-x-labels">
            {points.map(({ year }, index) => {
              if (index % 2 !== 0 && index !== points.length - 1) return null;
              if (index === points.length - 2 && points.length % 2 === 0) return null;
              return (
                <span key={year} style={{ "--chart-x": `${index * 100 / (points.length - 1)}%` } as CSSProperties}>
                  {year}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <details className="chart-data">
        <summary>View chart data</summary>
        <table>
          <caption className="archive-sr-only">Illustrative interest scores, out of 100</caption>
          <thead><tr><th scope="col">Year</th><th scope="col">Interest score</th></tr></thead>
          <tbody>
            {points.map(({ year, score }) => (
              <tr key={year}><th scope="row">{year}</th><td>{score}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

export function ArchiveExplorer({ trends, source }: { trends: CatalogueTrend[]; source: string }) {
  const [selectedSlug, setSelectedSlug] = useState(trends[0]?.slug);
  const [recent, setRecent] = useState(false);
  const selected = trends.find(({ slug }) => slug === selectedSlug) ?? trends[0];
  const example = selected && trendExamples.get(selected.slug);
  const history = example ? samplePoints(example.scores) : undefined;
  const points = recent ? history?.filter(({ year }) => year >= 2020) : history;
  const peak = history?.reduce((highest, point) => point.score > highest.score ? point : highest);
  const dormant = history?.filter(({ year }) => peak && year > peak.year)
    .reduce<Point | undefined>((lowest, point) => !lowest || point.score < lowest.score ? point : lowest, undefined);
  const latest = history?.[history.length - 1];

  return (
    <>
      <section id="timeline" className="archive-timeline" aria-labelledby="timeline-heading">
        <div className="archive-shell">
          <div className="section-heading timeline-heading">
            <div>
              <p className="archive-label section-kicker"><span aria-hidden="true" /> The timeline</p>
              <h2 id="timeline-heading">Rewind the trends.</h2>
            </div>
            <p>Pick a tape to explore its era, interest history, and a campaign it could inspire.</p>
          </div>

          {trends.length ? (
            <>
              <ul className="timeline-track" aria-label="Trends ordered by era">
                {trends.map((trend) => (
                  <li key={trend.slug}>
                    <button
                      className="timeline-card"
                      type="button"
                      data-active={selected?.slug === trend.slug}
                      aria-pressed={selected?.slug === trend.slug}
                      aria-controls="trend-analytics"
                      onClick={() => setSelectedSlug(trend.slug)}
                    >
                      <span className="timeline-art">
                        <span className="timeline-art-index" aria-hidden="true">{trend.era_year}</span>
                        <TapeCover trend={trend} />
                      </span>
                      <span className="timeline-card-copy">
                        <span><small>{trend.era_year}</small><strong>{trend.name}</strong></span>
                        <span className="card-arrow" aria-hidden="true">↗</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="timeline-meta">
                <span><i aria-hidden="true" /> {source}</span>
                <a href="#analytics">View trend analytics <span aria-hidden="true">↓</span></a>
              </div>
            </>
          ) : (
            <p className="archive-empty">The catalogue has no trends yet.</p>
          )}
        </div>
      </section>

      <section id="analytics" className="archive-analytics" aria-labelledby="analytics-heading">
        <div className="archive-shell">
          <div className="section-heading analytics-heading">
            <div>
              <p className="archive-label section-kicker"><span aria-hidden="true" /> Trend analytics</p>
              <h2 id="analytics-heading">See the comeback.</h2>
            </div>
            <p>Explore the arc from the original peak through quieter years to renewed interest.</p>
          </div>

          <div id="trend-analytics" className="analytics-layout">
            {!selected ? <p className="archive-empty">Trend analytics appear when the catalogue has entries.</p> : (
              <>
                <article className="analytics-panel">
                  <div className="chart-header">
                    <div>
                      <p className="archive-label chart-kicker">Interest over time</p>
                      <h3 aria-live="polite">{selected.name}</h3>
                    </div>
                    {points && (
                      <div className="chart-tabs" role="group" aria-label="Chart date range">
                        <button type="button" aria-pressed={!recent} onClick={() => setRecent(false)}>Full history</button>
                        <button type="button" aria-pressed={recent} onClick={() => setRecent(true)}>Since 2020</button>
                      </div>
                    )}
                  </div>
                  {points ? (
                    <>
                      <p className="chart-note"><i aria-hidden="true" /> Illustrative data · Interest index, 0–100</p>
                      <InterestChart points={points} />
                      <dl className="chart-milestones">
                        <div><dt>Original peak</dt><dd>{peak?.year}<span>{peak?.score} / 100</span></dd></div>
                        <div><dt>Quiet period low</dt><dd>{dormant?.year}<span>{dormant?.score} / 100</span></dd></div>
                        <div><dt>Latest sample</dt><dd>{latest?.year}<span>{latest?.score} / 100</span></dd></div>
                      </dl>
                    </>
                  ) : <p className="chart-empty">Interest history is unavailable for this trend.</p>}
                </article>

                <aside className="campaign-panel" aria-labelledby="campaign-heading">
                  <p className="archive-label">{example ? "Example campaign" : "From the catalogue"}</p>
                  <h3 id="campaign-heading">{example?.campaign ?? selected.name}</h3>
                  <p>{selected.description}</p>
                  {example && <dl>
                    <div><dt>Challenge</dt><dd>{example.format}</dd></div>
                    <div><dt>Reward</dt><dd>{example.reward}</dd></div>
                  </dl>}
                  <p><a href={"/campaign?trend=" + encodeURIComponent(selected.slug)}>Draft a campaign for this trend</a></p>
                </aside>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
