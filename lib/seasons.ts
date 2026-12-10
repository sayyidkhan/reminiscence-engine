import type { LocalEvidence } from "./trend-research";
import type { CampaignDraft } from "../supabase/functions/_shared/campaign";

export type BusinessBrief = { business: string; audience: string; brief: string; budget: string; unitCost: string };
export type TradingDay = { visits: number; participants: number; rewards: number; salesCents: number; extraCostCents: number };
export type Season = {
  id: string; trendSlug: string; trendName: string; brief: BusinessBrief; draft: CampaignDraft;
  evidence?: { description: string; source: string; local?: LocalEvidence };
  start: string; end: string; budgetCents: number; unitCents: number; margin: number;
  baselineVisits: number; baselineSalesCents: number; days: Record<string, TradingDay>;
};

export const cents = (value: string) => Math.round(Number(value) * 100);
export const currency = (value: number) => new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD", currencyDisplay: "narrowSymbol" }).format(value / 100);
export const singaporeDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export function summarizeSeason(season: Season) {
  const days = Object.values(season.days);
  const sum = (key: keyof TradingDay) => days.reduce((total, day) => total + day[key], 0);
  const visits = sum("visits");
  const sales = sum("salesCents");
  const participants = sum("participants");
  const rewards = sum("rewards");
  const rewardCost = rewards * season.unitCents;
  const costs = rewardCost + sum("extraCostCents");
  const visitChange = visits - season.baselineVisits * days.length;
  const salesChange = sales - season.baselineSalesCents * days.length;
  const contribution = Math.round(salesChange * season.margin / 100) - costs;
  return { count: days.length, visits, sales, participants, rewards, rewardCost, costs, visitChange, salesChange, contribution,
    participation: visits ? participants / visits : null, roi: costs ? contribution / costs : null };
}

export function nextSeason(season: Season) {
  const report = summarizeSeason(season);
  if (!report.count) return { repeat: false, advice: "Record a trading day to get a next-season suggestion." };
  if (report.contribution > 0 && report.visitChange > 0) return { repeat: true, advice: "Visits exceeded baseline and estimated contribution was positive. Test this challenge again in a comparable trading period." };
  if (report.contribution <= 0) return { repeat: true, advice: "Estimated contribution was flat or negative. Test a lower-cost reward or a smaller promotion budget next season." };
  return { repeat: false, advice: "Estimated contribution was positive, but visits did not rise above baseline. Try another theme with the same audience and compare footfall." };
}

// One record per season. Each daily edit reads and writes within a single transaction.
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("reminiscence-seasons", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("seasons", { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(open.result);
  });
}

export async function readSeasons(): Promise<Season[]> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("seasons");
    const request = tx.objectStore("seasons").getAll();
    tx.oncomplete = () => { db.close(); resolve(request.result); };
    tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

async function writeSeason(change: (store: IDBObjectStore) => void): Promise<void> {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("seasons", "readwrite");
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onabort = () => { db.close(); reject(tx.error); };
    change(tx.objectStore("seasons"));
  });
}

export const launchSeason = (season: Season) => writeSeason(store => { store.add(season); });

export const saveDay = (id: string, date: string, values: TradingDay) => writeSeason(store => {
  const request = store.get(id);
  request.onsuccess = () => {
    const season: Season | undefined = request.result;
    if (!season || date < season.start || date > season.end || date > singaporeDate()) {
      store.transaction.abort();
      return;
    }
    season.days[date] = values;
    store.put(season);
  };
});
