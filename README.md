# Reminiscence Engine

Reminiscence Engine helps merchants choose a nostalgic trend, launch an in-store challenge, and measure how the season traded against a baseline.

[Explore the live app](https://reminiscence-engine.vercel.app/) · [Singapore Builder Day entry](https://supabase.com/builderday/city/singapore/p/reminiscence-engine)

## Try a season

1. Open **Chat** and tell the assistant what’s on your mind, or tap a suggested message to start a conversation. To see a complete plan immediately, open the café example instead.
2. Review the suggested activity and reward. Ask for changes or select **Review campaign draft**. **Edit campaign details** lets you change the plan.
3. Select **Set up this campaign** when you are ready to enter dates, reward costs and typical daily trading figures. **Approve and launch campaign** opens the daily report.
4. Open **My campaigns** to record your results. **Analytics** is available separately for comparing historical interest or browsing the visual archive.

Approved seasons and daily entries live in IndexedDB in the current browser profile. Clearing site data removes them. The template workflow works without credentials. AI drafts use the server-side generation service.

## Ask the campaign assistant

From the landing page, choose **Chat** to open the campaign assistant. You can start with a question or a rough idea and add details as you go. For example, ask for a weekday café campaign for students with S$120 for rewards at S$3 each. The assistant can compare recent trend windows, inspect the underlying worldwide and Singapore sources, calculate the redemption cap, and read an optional season summary selected from this browser. Open **Research and sources** to inspect what it used. Follow up to refine the idea or choose **Review campaign draft** to edit it and set a trading baseline.

The TypeScript OpenAI Agents SDK runs on the Next.js server using `OPENAI_API_KEY`. The assistant supports the researched catalogue as well as connected catalogue records with evidence. The request includes the last four exchanges and only the selected season's aggregate figures. Conversation state lives in the open page. Assistant runs use `store: false` and disable SDK tracing. Each request allows up to five model turns within 80 seconds. The assistant allows 30 runs per rolling hour per server process, independently of the Supabase campaign generator's shared quota. For multi-instance deployments this limit applies separately to each instance.

## Run locally

Use **Node.js 24.x**. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The bundled catalogue, source records and historical charts work without credentials. You can search by name or year, compare two trends, and inspect the underlying monthly values.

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

- **Catalogue.** The archive combines Supabase catalogue records with three researched Singapore cases covering Hello Kitty collectibles, Pokémon Go, and Wordle. The app deduplicates by slug. Templates work for all six bundled trends. AI drafting requires a trend to exist in the connected database.
- **Singapore evidence.** Each of the six trend reports includes a dated observation and a publisher link. Google Year in Search provides historical rankings, NLB documents toy sales for a specific promotion, and local reporting provides context on the original three challenges. Campaign plans retain the evidence that was available when approved. Merchant performance comes from the merchant's own trading entries.
- **Interest history.** The charts use worldwide monthly user pageviews for each trend’s English Wikipedia article. The overview compares complete 1-, 3-, 6- or 12-month windows with the same months a year earlier. Volume totals include complete current windows. Growth requires comparable observations and a positive prior total. Gaps indicate missing observations. Each chart links to its Wikimedia source. Analytics offers a CSV download at `/analytics/data.csv` with one row per observed article-month, including series dimensions and a source URL. The query manifest is in [trend-research.json](lib/trend-research.json). Wordle starts in January 2022 to focus the series on the word game. The Hello Kitty series tracks the character and starts in 2015, after the historical Singapore promotion.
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
