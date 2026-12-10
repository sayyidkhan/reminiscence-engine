import { readTrends } from "../lib/trends";
import { exampleTrends } from "../lib/trend-examples";
import { ArchiveExplorer } from "./archive-explorer";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalogue = await readTrends();
  const connected = catalogue.status === "connected";
  return <>
    <main className="archive-main">
      <ArchiveExplorer trends={connected ? catalogue.trends : exampleTrends} source={connected ? "Catalogue connected" : "Showing the sample catalogue"} />
    </main>
    <footer className="archive-footer"><div className="archive-shell archive-footer-inner">
      <span>Reminiscence Engine</span>
      <a href="#top">Back to top ↑</a>
    </div></footer>
  </>;
}
