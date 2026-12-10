import { exampleTrends } from "./trend-examples";
import { researchedTrends } from "./trend-research";
import { createCatalogueClient } from "./supabase";

export async function readTrends() {
  try {
    const supabase = createCatalogueClient();
    if (!supabase) return { status: "unconfigured" } as const;

    const { data, error } = await supabase
      .from("trends")
      .select("slug, name, era_year, description")
      .order("era_year")
      .order("slug")
      .limit(30);

    if (!error) {
      return { status: "connected", trends: data } as const;
    }

    console.error("Supabase trend query failed:", error.code);
  } catch {
    console.error("Could not initialise the Supabase trend query.");
  }

  return { status: "unavailable" } as const;
}

export async function readCatalogue() {
  const result = await readTrends();
  const connected = result.status === "connected";
  const catalogue = connected ? result.trends : exampleTrends;
  const listed = new Set(catalogue.map(trend => trend.slug));
  const trends = [...catalogue, ...researchedTrends.filter(trend => !listed.has(trend.slug))]
    .sort((a, b) => a.era_year - b.era_year || a.slug.localeCompare(b.slug));
  return { trends, connected, generationSlugs: connected ? Array.from(listed) : [] };
}
