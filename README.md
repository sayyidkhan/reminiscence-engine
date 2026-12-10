# Reminiscence Engine

Reminiscence Engine helps merchants turn a familiar internet trend into an in-store campaign. Browse a VHS-style archive, see when a trend drew attention, then draft a customer challenge with a reward your business can afford.

[Explore the live app](https://reminiscence-engine.vercel.app/) · [Singapore Builder Day entry](https://supabase.com/builderday/city/singapore/p/reminiscence-engine)

## Try a campaign

1. Pick **Bottle Flip Challenge** from the archive. Compare its monthly Wikipedia pageviews with **Mannequin Challenge** or **Fidget Spinners** to see when each peaked.
2. Select **Draft a campaign**. The form carries over your trend. For example, a café owner might enter “Bring students into our Tiong Bahru café on quiet weekday afternoons during the school holidays.”
3. Enter a reward budget of **S$120** and a cost of **S$3** per reward. The app calculates a cap of **40 redemptions**. You can also leave both amounts blank.
4. Select **Generate draft** to review the theme, challenge, reward, schedule, promotion, and success metric. Drafts stay on the page for review. Reloading clears them.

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

- **Catalogue.** Next.js reads the three seeded trends from Supabase Postgres using a publishable key and a read-only row-level security policy. If the catalogue is unavailable, the home page shows the bundled examples. The campaign form requires a connected catalogue.
- **Interest history.** The charts use worldwide monthly user pageviews for each trend’s English Wikipedia article. The year-over-year figure compares the latest month with the same month a year earlier. Gaps indicate missing observations. Each chart links to its Wikimedia source.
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
