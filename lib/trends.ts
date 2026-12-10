import { createClient } from "@supabase/supabase-js";

export async function readTrends() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return { status: "unconfigured" } as const;
  }

  try {
    const supabase = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    });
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
