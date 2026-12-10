import { research } from "./trend-research";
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

/** Compare complete calendar windows with the same months a year earlier. */
export function interestWindow(months: Series["months"], end: string, length: number) {
  const window = Array.from({ length }, (_, i) => monthOffset(end, i + 1 - length));
  const total = (offset: number) => {
    let sum = 0;
    for (const month of window) {
      const value = months[monthOffset(month, offset)];
      if (value === undefined) return null;
      sum += value;
    }
    return sum;
  };
  const views = total(0);
  const previous = total(-12);
  return { views, previous, change: views !== null && previous !== null && previous > 0 ? views / previous - 1 : null };
}

export function evidenceFor(slug: string, through?: string, length = 3) {
  const series = interestFor(slug);
  if (!series) return;
  const months = Object.keys(series.months).sort();
  const latest = months.at(-1);
  if (!latest) return;
  const end = through && /^\d{4}-(0[1-9]|1[0-2])$/.test(through) && through <= latest ? through : latest;
  const window = [1, 3, 6, 12].includes(length) ? length : 3;
  const { views, change } = interestWindow(series.months, end, window);
  const period = window === 1 ? monthLabel(end) : monthLabel(monthOffset(end, 1 - window)) + " – " + monthLabel(end);
  const changeText = change === null ? "" : " (" + new Intl.NumberFormat("en-SG", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(change) + " year over year)";
  const description = views === null ? "Incomplete pageview history for " + period : period + " · " + views.toLocaleString("en-SG") + " worldwide English Wikipedia pageviews" + changeText;
  return { description, source: series.source, local: research.get(slug)?.local };
}
