# Reminiscence Engine architecture

Reminiscence Engine uses Next.js on Vercel and PostgreSQL on Supabase. The public catalogue and monthly Wikimedia snapshot power trend discovery. Merchants can launch an editable template or AI-assisted draft and track their results in a browser-local workspace. [Live app](https://reminiscence-engine.vercel.app/) · [Product requirements](docs/PRD.md) · [Product concept](docs/concept.md)

## Vercel and GitHub

- Vercel builds the Next.js App Router app from the repository root using the Node.js 24 runtime. The project is linked to GitHub, where development takes place on `main`. [Vercel project](https://vercel.com/sayyidkhans-projects/reminiscence-engine) · [GitHub main branch](https://github.com/sayyidkhan/reminiscence-engine/tree/main)
- The app renders `/` dynamically on the server. The catalogue request uses the Supabase Data API through `@supabase/supabase-js`, with caching disabled. It selects four fields, sorts by era year and slug, and returns up to 30 entries. [Catalogue page](app/page.tsx) · [Catalogue query](lib/trends.ts)
- The dynamic `/health` page checks Supabase and OpenAI in parallel and displays status and latency. [Production health page](https://reminiscence-engine.vercel.app/health) · [Health page source](app/health/page.tsx) · [Connection checks](lib/health.ts)

### Live request path

```mermaid
flowchart LR
    A[Browser] --> B[Next.js catalogue on Vercel]
    B -->|Server-side read with publishable key| C[Supabase Data API]
    C -->|anon SELECT policy| D[(PostgreSQL public.trends)]
```

## Supabase and the current schema

The hosted project is `reminiscence-engine` in Singapore (`ap-southeast-1`). PostgreSQL is the source of truth for the catalogue. The checked-in migration version `20261210113650` matches the hosted migration history. It creates `public.trends`, sets access policies, and inserts the three demo themes. [Supabase project](https://supabase.com/dashboard/project/xqqbsdbwhkexazgtnzod) · [Catalogue migration](supabase/migrations/20261210113650_create_trend_catalogue.sql)

| Column | PostgreSQL type | Constraints and purpose |
| --- | --- | --- |
| `slug` | `text` | Primary key and stable catalogue identifier |
| `name` | `text` | Required display name |
| `era_year` | `smallint` | Required, from 1900 through 2100 inclusive. Represents the illustrative era. |
| `description` | `text` | Required description of the theme or activity |

Row Level Security (RLS) is enabled. The migration revokes table grants from `PUBLIC`, `anon`, and `authenticated`, then grants `SELECT` to `anon`. The `Visitors can read catalogue trends` policy lets that role read every row. The app's publishable key uses this anonymous access, which permits reads and denies inserts, updates, and deletes. The migration seeds data with database-owner access. [Supabase Table Editor](https://supabase.com/dashboard/project/xqqbsdbwhkexazgtnzod/editor/17662?schema=public)

## OpenAI and environment variables

| Variable | Where it is configured | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Local server environment and Vercel Development, Preview, and Production | Base URL of the Supabase project |
| `SUPABASE_PUBLISHABLE_KEY` | Local server environment and Vercel Development, Preview, and Production | Read the catalogue under the PostgreSQL `anon` role |
| `OPENAI_API_KEY` | Local server environment, sensitive Vercel Preview and Production variable, and hosted Supabase Edge Function secret | Authenticate server-side OpenAI requests |
| `CAMPAIGN_FUNCTION_TOKEN` | Local server environment, sensitive Vercel Preview and Production variable, and hosted Supabase Edge Function secret | Authenticate calls from the Next.js server to the campaign function |

The catalogue uses Supabase. The health page sends a server-side `GET /v1/models` request to verify that OpenAI accepts the configured key for the models endpoint. The Supabase check reads up to one catalogue slug with the same client used on `/`. The checks have a five-second timeout per service. [Connection checks](lib/health.ts) · [Local environment template](.env.example)

The browser submits the selected trend and business brief from `/campaign` to `POST /api/campaign`. Next.js forwards the request to the Supabase `generate-campaign` Edge Function. The function authenticates the app server, looks up the trend in the catalogue, and requests a structured draft from the OpenAI Responses API. Given a reward budget and unit cost, it computes the whole-number redemption cap using integer cents. The demo returns the draft to the browser for review. [Campaign page](app/campaign/page.tsx) · [API route](app/api/campaign/route.ts) · [Edge Function](supabase/functions/generate-campaign/index.ts)

A service-role-only PostgreSQL function permits up to 30 generation attempts per hour across the demo. It updates a single row in `campaign_private.generation_limit`. Campaign briefs and drafts are passed through the request and response. [Edge Function secrets](https://supabase.com/docs/guides/functions/secrets) · [Vercel environment variables](https://vercel.com/docs/environment-variables)

## Merchant season reports

The overview ranks comparable windows from the bundled Wikimedia series. Selecting a row connects its historical evidence to the campaign form. Both catalogue templates and AI drafts pass through the same editable approval step.

The browser stores each approved plan, business brief, reward economics, baseline and dated trading totals in IndexedDB. Updating a date runs in one read/write transaction and replaces that date's totals. `/seasons` calculates results from recorded dates. Unlogged days are excluded. Estimated incremental contribution applies the merchant's gross margin to the sales difference and deducts reward and other campaign costs. The next-season suggestion uses observed visit and contribution differences. [Season model](lib/seasons.ts) · [Reports](app/seasons/season-reports.tsx)

## Proposed schema for campaign generation

The following tables describe the next stage of the workflow, including historical evidence and saved merchant approvals.

| Table | Purpose |
| --- | --- |
| `trend_series` | Ties a trend to an evidence source and records geography, unit, and query window |
| `trend_observations` | Stores values by `(series_id, period_start)` so imports can upsert without duplicating periods |
| `businesses` | Stores merchant profiles |
| `campaign_briefs` | Captures the audience, objective, campaign duration, and budget for a business |
| `campaigns` | Stores the selected trend, evidence snapshot, draft, reward cap, and approval state |

Postgres will rank trends from the observations before the Edge Function generates a draft. Wikimedia pageviews provide historical attention, Singapore Google Trends exports provide local relative interest, and SingStat is a potential source of industry context. The proposed series metadata preserves those differences when presenting evidence. [Data strategy](docs/PRD.md#8-data-strategy)

## Verify the setup

1. Open the [live Vercel app](https://reminiscence-engine.vercel.app/) and confirm it displays **Connected to Supabase** and three demo trends.
2. Open the [Supabase SQL Editor](https://supabase.com/dashboard/project/xqqbsdbwhkexazgtnzod/sql/new) and run the query below. The seed migration adds Bottle Flip Challenge, Mannequin Challenge, and Fidget Spinners.
3. Open `/health` to see both connection results. For local development, use Node.js 24, set the server environment variables, and run `npm ci` followed by `npm run dev`. [Production health page](https://reminiscence-engine.vercel.app/health) · [Local setup](README.md#run-locally)

```sql
select slug, name, era_year, description
from public.trends
order by era_year, slug;
```
