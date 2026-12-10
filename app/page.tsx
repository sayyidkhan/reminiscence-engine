import { Suspense } from "react";
import { readTrends } from "../lib/trends";
import { exampleTrends } from "../lib/trend-examples";
import { ArchiveExplorer, TapeCover } from "./archive-explorer";
import { TrendLoading } from "./trend-loading";
import "./archive.css";

export const dynamic = "force-dynamic";

async function Catalogue() {
  const result = await readTrends();
  const connected = result.status === "connected";

  return (
    <ArchiveExplorer
      trends={connected ? result.trends : exampleTrends}
      source={connected ? "Catalogue connected" : "Showing the sample catalogue"}
    />
  );
}

export default function Home() {
  return (
    <div className="archive-page" id="top">
      <header className="archive-topbar">
        <div className="archive-shell topbar-inner">
          <a className="wordmark" href="#top">
            <span className="wordmark-icon" aria-hidden="true"><i /><i /><i /></span>
            <span>Reminiscence<span className="wordmark-second"> Engine</span></span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#timeline">Timeline</a>
            <a href="#analytics">Analytics</a>
            <a href="/campaign">Draft a campaign</a>
          </nav>
          <a href="#timeline" className="topbar-action">Open archive <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main className="archive-main">
        <section className="archive-shell archive-hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <p className="archive-label hero-label"><span aria-hidden="true" /> The nostalgia trend archive</p>
            <h1 id="hero-heading">The past is <em>trending.</em></h1>
            <p className="hero-description">Explore throwback trends and turn familiar moments into seasonal campaigns for your business.</p>
            <a className="archive-primary" href="#timeline">Explore the timeline <span aria-hidden="true">↘</span></a>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-grid" />
            <div className="hero-orbit" />
            <div className="hero-tapes">
              {[exampleTrends[1], exampleTrends[0], exampleTrends[2]].map((trend) => (
                <TapeCover key={trend.slug} trend={trend} />
              ))}
            </div>
            <span className="hero-art-caption">THE THROWBACK COLLECTION</span>
          </div>
        </section>

        <Suspense fallback={<TrendLoading />}>
          <Catalogue />
        </Suspense>
      </main>

      <footer className="archive-footer">
        <div className="archive-shell archive-footer-inner">
          <span>Reminiscence Engine</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </footer>
    </div>
  );
}
