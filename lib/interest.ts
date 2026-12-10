import snapshot from "./interest-history.json";

type Series = { source: string; months: Record<string, number> };
const series = new Map<string, Series>(Object.entries(snapshot));
export const interestFor = (slug: string) => series.get(slug);

export function monthOffset(month: string, offset: number) {
  const [year, number] = month.split("-").map(Number);
  return new Date(Date.UTC(year, number - 1 + offset, 1)).toISOString().slice(0, 7);
}

const formatter = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });
export const monthLabel = (month: string) => formatter.format(new Date(month + "-01T00:00:00Z"));

export function interestSummary({ months }: Series) {
  const records = Object.entries(months).sort(([a], [b]) => a.localeCompare(b));
  const [latest, views] = records[records.length - 1];
  const peak = records.reduce((best, point) => point[1] > best[1] ? point : best);
  const afterPeak = records.filter(([month]) => month > peak[0]);
  const quiet = afterPeak.length ? afterPeak.reduce((low, point) => point[1] < low[1] ? point : low) : null;
  const priorYear = months[monthOffset(latest, -12)];
  return { latest, views, peak, quiet, change: priorYear > 0 ? (views / priorYear - 1) : null };
}
