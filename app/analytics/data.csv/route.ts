import { interestFor } from "../../../lib/interest";
import { research } from "../../../lib/trend-research";

export const dynamic = "force-static";

export function GET() {
  const rows = [["trend_slug", "article", "project", "geography", "access", "agent", "month", "pageviews", "source_url"]];
  for (const [slug, topic] of research) {
    const history = interestFor(slug);
    if (!history) continue;
    for (const [month, views] of Object.entries(history.months)) {
      rows.push([slug, topic.article, "en.wikipedia", "Worldwide", "all-access", "user", month, String(views), history.source]);
    }
  }
  const csv = rows.map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(",")).join("\r\n");
  return new Response(csv + "\r\n", { headers: {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="reminiscence-pageviews.csv"',
  } });
}
