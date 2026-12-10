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
