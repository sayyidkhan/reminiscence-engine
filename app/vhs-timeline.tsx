"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import { trendExamples } from "../lib/trend-examples";
import type { CatalogueTrend } from "../lib/trend-examples";
import "./vhs-timeline.css";

type Props = {
  trends: CatalogueTrend[];
  selectedSlug?: string;
  onSelect: (slug: string) => void;
  source: string;
  search: string;
  onSearch: (query: string) => void;
};

const wraps = (index: number, count: number) => ((index % count) + count) % count;
const wingSize = 10;

function Sleeve({ trend, spine }: { trend: CatalogueTrend; spine: boolean }) {
  const sample = trendExamples.get(trend.slug);
  return (
    <span className="vhs-sleeve" data-art={sample?.art ?? "generic"} aria-hidden="true">
      <span className="vhs-cover">
        {!sample && <strong>{trend.name}</strong>}
      </span>
      <span className="vhs-spine">
        <i />
        <strong>{sample?.tapeTitle ?? trend.name}</strong>
        <small>VHS</small>
      </span>
      <span className={spine ? "vhs-side" : "vhs-cover-edge"} />
    </span>
  );
}

export function VhsTimeline({ trends, selectedSlug, onSelect, source, search, onSearch }: Props) {
  const router = useRouter();
  const [lastPosition, setLastPosition] = useState(0);
  const selectedCover = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const draggedAt = useRef(0);
  const selectedIndex = Math.max(0, trends.findIndex(trend => trend.slug === selectedSlug));
  const count = trends.length;
  const active = trends[selectedIndex];
  const center = count ? lastPosition + selectedIndex - wraps(lastPosition, count) : 0;
  const wing = count > 1 ? wingSize : 0;
  const reportHref = active && "/analytics/" + encodeURIComponent(active.slug);
  const years = [...new Set(trends.map(trend => trend.era_year))];

  function selectPosition(position: number) {
    const trend = trends[wraps(position, count)];
    if (!trend) return;
    setLastPosition(position);
    onSelect(trend.slug);
  }

  function handleKeys(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    selectPosition(center + (event.key === "ArrowRight" ? 1 : -1));
    if (event.target === selectedCover.current) {
      requestAnimationFrame(() => selectedCover.current?.focus({ preventScroll: true }));
    }
  }

  function finishSwipe(event: PointerEvent) {
    if (touchStart.current === null) return;
    const offset = event.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(offset) < 36 || count < 2) return;
    draggedAt.current = Date.now();
    selectPosition(center + (offset < 0 ? 1 : -1));
  }

  return (
    <section className="vhs-timeline" id="timeline" aria-labelledby="archive-title">
      <div className="vhs-intro archive-shell">
        <h1 id="archive-title">The nostalgia archive<span>.</span></h1>
        <label className="vhs-search">
          <span>Search the archive</span>
          <input type="search" placeholder="Trend or year" value={search} onChange={event => onSearch(event.target.value)} />
        </label>
      </div>
      {active ? (
        <>
          <div className="vhs-stage" role="group" aria-label="VHS trend shelf" onKeyDown={handleKeys}
            onPointerDown={event => { touchStart.current = event.clientX; }}
            onPointerCancel={() => { touchStart.current = null; }} onPointerUp={finishSwipe}>
            <div className="vhs-year-ghost" aria-hidden="true">{active.era_year}</div>
            <div className="vhs-shadow" />
            {Array.from({ length: 2 * wing + 1 }, (_, i) => {
              const offset = i - wing;
              const position = center + offset;
              const trend = trends[wraps(position, count)];
              const depth = Math.abs(offset);
              const spread = depth ? 1 - (1 - (depth - 1) / (wingSize - 1)) ** 1.6 : 0;
              const style = {
                "--distance": spread,
                "--direction": Math.sign(offset),
                "--scale": 1 / (1 + depth * .137),
                "--turn": `${Math.sign(offset) * (depth ? 12 : 0)}deg`,
                zIndex: wingSize + 2 - depth,
              } as CSSProperties;
              return (
                <button key={position} type="button" className="vhs-item" data-open={depth === 0}
                  ref={depth === 0 ? selectedCover : undefined}
                  data-ink={wraps(position, 7)} style={style} tabIndex={depth === 0 ? 0 : -1}
                  aria-label={depth ? `Select ${trend.name}` : `Explore ${trend.name} analytics`}
                  onClick={() => {
                    if (Date.now() - draggedAt.current < 350) return;
                    if (depth) selectPosition(position);
                    else router.push(reportHref);
                  }}>
                  <Sleeve trend={trend} spine={depth !== 0} />
                </button>
              );
            })}
          </div>
          <div className="vhs-caption archive-shell" onKeyDown={handleKeys}>
            <button className="vhs-arrow" type="button" disabled={count < 2} onClick={() => selectPosition(center - 1)} aria-label="Previous trend">←</button>
            <div aria-live="polite" aria-atomic="true" className="vhs-selected">
              <p className="vhs-era">{active.era_year} <span>/</span> TREND ARCHIVE</p>
              <h2 key={active.slug}>{active.name}</h2>
              <Link href={reportHref}>Explore trend <span aria-hidden="true">↗</span></Link>
            </div>
            <button className="vhs-arrow" type="button" disabled={count < 2} onClick={() => selectPosition(center + 1)} aria-label="Next trend">→</button>
          </div>
          <div className="vhs-index archive-shell">
            <div className="vhs-index-meta"><span>Archive timeline</span><span>{String(selectedIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span></div>
            <div className="vhs-ruler" role="group" aria-label="Browse by year">
              {years.map(year => (
                <button key={year} type="button" aria-label={`Browse trends from ${year}`}
                  aria-pressed={active.era_year === year}
                  onClick={() => selectPosition(trends.findIndex(trend => trend.era_year === year))}>
                  {year}
                </button>
              ))}
            </div>
            {source !== "Catalogue connected" && <small className="vhs-origin">{source}</small>}
          </div>
        </>
      ) : <p className="archive-shell vhs-empty">{search.trim() ? "No matching trends. Try another name or year." : "The catalogue has no trends yet."}</p>}
    </section>
  );
}
