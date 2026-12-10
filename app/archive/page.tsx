import { readCatalogue } from "../../lib/trends";
import { ArchiveExplorer } from "../archive-explorer";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const { trends, connected } = await readCatalogue();
  return <>
    <main className="archive-main">
      <ArchiveExplorer trends={trends} source={connected ? "Catalogue connected" : "Using the bundled catalogue"} />
    </main>
    <footer className="archive-footer"><div className="archive-shell archive-footer-inner">
      <span>Reminiscence Engine</span>
      <a href="#top">Back to top ↑</a>
    </div></footer>
  </>;
}
