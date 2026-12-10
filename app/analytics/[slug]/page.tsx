import { notFound } from "next/navigation";
import { readCatalogue } from "../../../lib/trends";
import { TrendAnalytics } from "../../trend-analytics";

export const dynamic = "force-dynamic";

export default async function TrendReportPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ through?: string; months?: string; rank?: string }>;
}) {
  const [{ slug }, query, { trends }] = await Promise.all([params, searchParams, readCatalogue()]);
  const trend = trends.find(item => item.slug === slug);
  if (!trend) notFound();

  const length = Number(query.months);
  const period = typeof query.through === "string" && /^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(query.through) && [1, 3, 6, 12].includes(length)
    ? { end: query.through, length } : undefined;
  const overviewHref = period ? `/analytics?through=${period.end}&months=${length}&rank=${query.rank === "views" ? "views" : "change"}` : "/analytics";
  return <main className="archive-main"><TrendAnalytics overviewHref={overviewHref} selected={trend} trends={trends} period={period} /></main>;
}
