# Reminiscence Engine submission

| Form field | Value |
| --- | --- |
| Link to your app | https://reminiscence-engine.vercel.app/ |
| GitHub repo | https://github.com/sayyidkhan/reminiscence-engine |

**Published entry** — [Reminiscence Engine on Builder Day](https://supabase.com/builderday/city/singapore/p/reminiscence-engine)

## Verification

| Detail | Evidence |
| --- | --- |
| Hosted Supabase project | [reminiscence-engine](https://supabase.com/dashboard/project/xqqbsdbwhkexazgtnzod), reference `xqqbsdbwhkexazgtnzod` |
| Supabase feature | Database. [Catalogue query](../lib/trends.ts) reads `public.trends`. The [catalogue migration](../supabase/migrations/20261210113650_create_trend_catalogue.sql) creates the table and seeds three demo entries. |
| Live connection | Open the public app link above and look for “Connected to Supabase” on the trend catalogue. |
| Build timing | Singapore Builder Day started at 19:17 SGT on 10 December 2026. The first repository commit is timestamped 19:20 SGT (`39e1e05`). The app scaffold and catalogue are in commit `75dd533` at 19:36 SGT. |
