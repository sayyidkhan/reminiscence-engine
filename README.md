# Reminiscence Engine

Reminiscence Engine helps merchants choose a nostalgic trend, launch an in-store challenge, and measure how the season traded against a baseline.

[Explore the live app](https://reminiscence-engine.vercel.app/) · [Singapore Builder Day entry](https://supabase.com/builderday/city/singapore/p/reminiscence-engine)

## Try a season

1. In **Nostalgia overview**, select a reporting window and rank trends by pageviews or year-over-year change. Select **Bottle Flip Challenge** to inspect its monthly history and source.
2. Select **Draft a campaign**. Enter your business, audience and objective. A café might aim to bring students in during quiet weekday afternoons. A reward budget of **S$120** at **S$3** per reward covers **40 redemptions**.
3. Choose **Use campaign template** or, with the backend configured, **Generate AI draft**. Edit the challenge, reward, rules and promotional copy. Set the season dates, usual daily visits and sales, and gross margin before campaign costs.
4. **Approve and launch season** saves the approved plan and opens its report. The merchant runs the promotion in-store. The approved copy remains available in the report.
5. Record each trading day's visits, participants, redemptions, sales and other campaign costs. Correct an entry by selecting the same date. The report compares logged days with the daily baseline and suggests what to test next.

Approved seasons and daily entries live in IndexedDB in the current browser profile. Clearing site data removes them. The template workflow works without credentials. AI drafts use the server-side generation service.

## Run locally

Use **Node.js 24.x**. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The sample catalogue and historical charts work without credentials. You can search by name or year, compare two trends, and inspect the underlying monthly values.

### Enable campaign generation

For the full workflow, start Docker and install the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started). From the repository root, run the following commands.

```sh
supabase start
supabase status
cp .env.example .env.local
```

On a fresh stack, the migrations create and seed the trend catalogue and install the hourly generation limit. For an existing local stack, apply pending migrations with `supabase migration up --local`.

Configure the Next.js server in `.env.local`. Create `supabase/functions/.env` for the two function secrets shown below. Both files are ignored by Git.

| Variable | Next.js server | Edge Function |
| --- | --- | --- |
| `SUPABASE_URL` | Local API URL from `supabase status` | Supplied by Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key from the same output, or the local `anon` key | Uses the Supabase-provided keys |
| `CAMPAIGN_FUNCTION_TOKEN` | A random secret, e.g. the output of `openssl rand -hex 32` | Copy the same value here to authenticate the app server |
| `OPENAI_API_KEY` | Optional, enables the OpenAI health check | Required to generate drafts |

Restart `npm run dev` after editing the environment. In another terminal, serve the function from the repository root.

```sh
supabase functions serve generate-campaign --env-file supabase/functions/.env
```

Open the [local health page](http://localhost:3000/health) to check catalogue access and OpenAI model-list access. To test generation end to end, submit a brief on the [campaign page](http://localhost:3000/campaign).

## How it works

- **Catalogue.** Next.js reads the three seeded trends from Supabase Postgres using a publishable key and a read-only row-level security policy. If the catalogue is unavailable, the home page shows the bundled examples. The template workflow also supports the bundled catalogue.
- **Interest history.** The charts use worldwide monthly user pageviews for each trend’s English Wikipedia article. The overview compares complete 1-, 3-, 6- or 12-month windows with the same months a year earlier. Volume totals include complete current windows. Growth requires comparable observations and a positive prior total. Gaps indicate missing observations. Each chart links to its Wikimedia source.
- **Campaign drafts.** The browser sends the brief to `POST /api/campaign`. Next.js calls the Supabase Edge Function, which looks up the trend and sends its catalogue description, the brief, and the calculated reward cap to the OpenAI Responses API. Postgres limits the demo to **30 generation attempts per clock hour** across all visitors.

## Development and deployment

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check TypeScript types |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `python3 scripts/refresh-interest.py` | Refresh the Wikimedia snapshot through the last completed UTC month. Commit the updated [history file](lib/interest-history.json) to include it in the next build. |

To deploy, link the CLI to your hosted Supabase project with `supabase link --project-ref <project-ref>`. Review the migrations with `supabase db push --dry-run`, then apply them with `supabase db push`. Set the two function secrets in the Supabase dashboard and deploy with `supabase functions deploy generate-campaign`. [Supabase function secrets](https://supabase.com/docs/guides/functions/secrets)

Import the repository into Vercel using the Next.js preset, the repository root, and Node.js 24.x. Set the Next.js variables from the table above for each deployment environment, using the hosted project's URL and publishable key. Deploy and open `/health` to check the connections.

[Architecture](ARCHITECTURE.md) · [Product requirements](docs/PRD.md) · [Builder Day submission notes](docs/submission.md)
