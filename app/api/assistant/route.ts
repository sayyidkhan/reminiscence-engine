import { advise, assistantInput } from "../../../lib/merchant-assistant";

export const maxDuration = 90;
const hourlyRuns: number[] = [];
const hour = 60 * 60 * 1000;
const limit = 30;
const bodyLimit = 48_000;

function error(message: string, status: number, headers?: HeadersInit) {
  return Response.json({ error: message }, { status, headers });
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return error("Send a JSON request.", 415);
  if (Number(request.headers.get("content-length")) > bodyLimit) return error("This conversation is too long.", 413);
  let input;
  try {
    const reader = request.body?.getReader();
    if (!reader) return error("Enter a question.", 400);
    const decoder = new TextDecoder();
    let size = 0, body = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > bodyLimit) { await reader.cancel(); return error("This conversation is too long.", 413); }
      body += decoder.decode(value, { stream: true });
    }
    input = assistantInput.safeParse(JSON.parse(body + decoder.decode()));
  } catch { return error("Could not read that request.", 400); }
  if (!input.success) return error("Check the question and selected season, then try again.", 400);
  if (!process.env.OPENAI_API_KEY) return error("The assistant needs a server-side OpenAI API key.", 503);
  const now = Date.now();
  while (hourlyRuns.length && hourlyRuns[0] <= now - hour) hourlyRuns.shift();
  if (hourlyRuns.length >= limit) return error("The assistant has reached its hourly run limit.", 429, {
    "Retry-After": String(Math.ceil((hourlyRuns[0] + hour - now) / 1000)),
  });
  hourlyRuns.push(now);
  const signal = AbortSignal.any([request.signal, AbortSignal.timeout(80_000)]);
  try {
    return Response.json(await advise(input.data, signal), { headers: { "Cache-Control": "no-store" } });
  } catch (cause) {
    const status = typeof cause === "object" && cause !== null && "status" in cause ? cause.status : undefined;
    console.error("Campaign assistant run failed", cause instanceof Error ? cause.name : "UnknownError", typeof status === "number" ? status : "");
    if (signal.aborted) return error("The assistant run timed out or was cancelled. Try a shorter question.", 504);
    if (status === 429) return error("The AI provider reached its usage limit. Try again later.", 429);
    return error("The assistant could not complete this run. Your request is still available to edit and retry.", 502);
  }
}
