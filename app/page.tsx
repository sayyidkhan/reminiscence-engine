import { PageLink } from "./page-transition";
import Image from "next/image";
import { readTrends } from "../lib/trends";
import { exampleTrends } from "../lib/trend-examples";
import { ArchiveExplorer } from "./archive-explorer";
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
            <Image src="/cassette-ghost.webp" alt="" width={48} height={52} className="archive-brand-mascot" />
            <span>Reminiscence<span className="wordmark-second"> Engine</span></span>
          </a>
          <nav aria-label="Main navigation">
            <a href="#overview">Overview</a>
            <a href="#timeline">Archive</a>
            <PageLink href="/seasons">Season reports</PageLink>
          </nav>
          <PageLink href="/campaign" className="topbar-action">Draft a campaign <span aria-hidden="true">↗</span></PageLink>
        </div>
      </header>

      <main className="archive-main">
        <Catalogue />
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
