# Reminiscence Engine

A Next.js app on Vercel backed by Supabase. The hackathon scaffold displays a public, read-only catalogue of three illustrative trends. It requires no merchant sign-in.

## Run locally

Use Node.js 24 and a Supabase project. To run Supabase locally, start Docker and use the Supabase CLI in this repo.

```sh
npm ci
supabase start
cp .env.example .env.local
```

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `.env.local` using the API URL and publishable key shown by `supabase status`. If an older local CLI only prints an `anon` key, use that value. Then run `npm run dev` and open `http://localhost:3000`. A working connection shows **Connected to Supabase** and three demo themes.

The local start applies the migration to a fresh database. If you already have this local stack running and started it before the migration existed, apply the pending migration with `supabase migration up --local`.

## Connection health

Open [`/health`](http://localhost:3000/health) to check OpenAI API access and read access to the Supabase catalogue. Use **Refresh checks** to run both checks again. Each service shows up to 18 results from the current browser tab. Set `OPENAI_API_KEY` in your local server environment or Vercel project settings to enable the OpenAI check. It lists models without running inference.

## Vercel preview

1. Link the repo to the intended hosted Supabase project with `supabase link --project-ref <project-ref>`. Review the pending migration with `supabase db push --dry-run`, then apply it with `supabase db push`.
2. Import the GitHub repo in Vercel with the **Next.js** preset and the repository root as the root directory. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` for Preview using the hosted Supabase project values. For production, configure the variables in the Production environment too.
3. Open the Vercel preview and confirm the same three catalogue entries appear. Check the deployment logs if the page reports a database error.

The app uses only the publishable key. The database grants visitors SELECT through Row Level Security, and the migration inserts the demo entries with database-owner access.

## Trend discovery

On the home page, search the archive by name or year, explore monthly interest, compare two trends, and carry the selected trend into a campaign draft. The chart uses worldwide user pageviews for the English Wikipedia articles. Its year-over-year figure compares the latest month with the same month one year earlier. Missing months appear as gaps.

The app serves a checked-in snapshot so discovery works without a runtime analytics key. To refresh all three histories through the last completed UTC month, run `python3 scripts/refresh-interest.py` and include the updated `lib/interest-history.json` in the next build. Each series includes its public Wikimedia API source URL.
