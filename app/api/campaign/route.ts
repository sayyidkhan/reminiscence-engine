import { invalidCampaignInput, readCampaignRequest } from "../../../supabase/functions/_shared/campaign";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ error: "Send the campaign brief as JSON." }, { status: 415 });
  }

  const input = await readCampaignRequest(request);
  if (!input) return Response.json({ error: invalidCampaignInput }, { status: 400 });

  const url = process.env.SUPABASE_URL;
  const token = process.env.CAMPAIGN_FUNCTION_TOKEN;
  if (!url || !token) {
    return Response.json({ error: "Campaign generation is not configured." }, { status: 503 });
  }

  try {
    const response = await fetch(new URL("/functions/v1/generate-campaign", url), {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-campaign-token": token },
      body: JSON.stringify(input),
      redirect: "error",
      signal: AbortSignal.timeout(50_000),
    });
    if (response.status === 401 || !response.headers.get("content-type")?.includes("application/json")) {
      return Response.json({ error: "Campaign generation is temporarily unavailable." }, { status: 502 });
    }
    return Response.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (cause) {
    const timedOut = cause instanceof DOMException && cause.name === "TimeoutError";
    return Response.json({
      error: timedOut ? "The campaign request timed out. Try again." : "Could not reach the campaign service. Try again.",
    }, { status: timedOut ? 504 : 502 });
  }
}
