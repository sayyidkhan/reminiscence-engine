import { createCatalogueClient } from "./supabase";

type CheckResult = {
  status: "healthy" | "unconfigured" | "unavailable";
  detail: string;
};

async function checkConnection(
  name: string,
  probe: (signal: AbortSignal) => Promise<CheckResult>,
) {
  const startedAt = performance.now();
  const signal = AbortSignal.timeout(5_000);

  let result: CheckResult;
  try {
    result = await probe(signal);
  } catch {
    result = { status: "unavailable", detail: "Check the connection settings and try again." };
  }

  if (signal.aborted) {
    result = { status: "unavailable", detail: "The check timed out after 5 seconds." };
  }

  return {
    name,
    ...result,
    latencyMs: result.status === "unconfigured" ? null : Math.round(performance.now() - startedAt),
  };
}

export async function checkConnections() {
  return Promise.all([
    checkConnection("OpenAI", async (signal) => {
      const key = process.env.OPENAI_API_KEY?.trim();
      if (!key) {
        return { status: "unconfigured", detail: "Set OPENAI_API_KEY on the server." };
      }

      const response = await fetch("https://api.openai.com/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
        redirect: "error",
        signal,
      });
      await response.body?.cancel();

      if (!response.ok) {
        return {
          status: "unavailable",
          detail: `The models API returned HTTP ${response.status}.`,
        };
      }

      return { status: "healthy", detail: "The models API accepted the configured key." };
    }),
    checkConnection("Supabase", async (signal) => {
      const supabase = createCatalogueClient();
      if (!supabase) {
        return {
          status: "unconfigured",
          detail: "Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY on the server.",
        };
      }

      const { error, status } = await supabase
        .from("trends")
        .select("slug")
        .limit(1)
        .retry(false)
        .abortSignal(signal);

      if (error || status !== 200) {
        return {
          status: "unavailable",
          detail: status
            ? `The catalogue query returned HTTP ${status}.`
            : "Could not reach Supabase.",
        };
      }

      return { status: "healthy", detail: "The catalogue could be read with the configured key." };
    }),
  ]);
}
