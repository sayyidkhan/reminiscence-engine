# Reminiscence Engine

*Turning yesterday's memories into tomorrow's customers.*

**Version:** 0.1  
**Category:** AI-powered temporal market intelligence  
**Initial market:** Singapore

## 1. Product vision

Help businesses unlock commercial opportunities by identifying cultural memories and nostalgic experiences that are regaining consumer interest.

## 2. Problem statement

Businesses invest in marketing campaigns, events and themed experiences without sufficient evidence of which cultural themes will resonate with their target customers.

Nostalgia-driven marketing is largely based on intuition rather than data.

## 3. Proposed solution

An intelligence engine that combines historical time-series data, cultural context and artificial intelligence to identify commercially relevant nostalgia opportunities.

The engine helps businesses determine what experiences from the past could be worth reviving today.

## 4. Target customers

- F&B businesses
- Retailers
- Shopping malls
- Event organisers
- Marketing agencies
- Experiential entertainment businesses

## 5. Core value proposition

Identify what people are rediscovering, understand why it matters and translate that interest into business opportunities.

## 6. Product objectives

- Identify resurgent cultural trends.
- Understand the commercial relevance of nostalgia.
- Reduce uncertainty when selecting marketing themes.
- Help businesses generate more customer visits and sales through validated experiments.

## 7. Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js on Vercel |
| Database | Supabase PostgreSQL |
| Backend | Supabase Edge Functions |
| Intelligence | OpenAI API |
| Version control | GitHub |
| Development | OpenAI Codex |

Native PostgreSQL is the preferred time-series foundation. Timestamp columns, SQL aggregations, window functions, B-tree and BRIN indexes, and native partitioning can support historical trend analysis. A dedicated time-series database is not required for the initial scope. Supabase Cron, Realtime and pgvector remain optional rather than core dependencies.

References: [Supabase documentation](https://supabase.com/docs), [PostgreSQL partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html), [PostgreSQL window functions](https://www.postgresql.org/docs/current/tutorial-window.html).

## 8. Data strategy

Combine historical cultural interest, geographical relevance and commercial performance data.

| Source | Role | Limitations |
| --- | --- | --- |
| [Wikimedia Pageviews API](https://doc.wikimedia.org/generated-data-platform/aqs/analytics-api/reference/page-views.html) | Primary historical time series; daily or monthly cultural attention since July 2015 | Per-article pageviews are global, not Singapore-specific. |
| [Google Trends Singapore](https://trends.google.com/trends/explore?geo=SG) | Local relative search interest and evidence of resurgence; CSV exports | Normalised 0–100 scores, not absolute search volumes; API access is not assumed. |
| [SingStat Table Builder](https://tablebuilder.singstat.gov.sg/) | Monthly retail and F&B industry context | Aggregate industry performance does not establish individual campaign outcomes. |

Wikimedia Pageviews is the recommended primary source for accessible historical time-series data. Google Trends provides complementary local demand signals, and SingStat provides commercial context.

The conceptual opportunity combines historical popularity, renewed interest and commercial relevance. Public attention is a proxy for demand, not evidence of purchasing behaviour or causal sales uplift.

## 9. Success metrics

- Incremental customer footfall
- Campaign conversion rate
- Incremental revenue
- Return on marketing investment

These are intended business outcomes to validate through real campaign experiments, not results established by the public datasets.

## 10. Long-term vision

Become a cultural intelligence platform that helps businesses anticipate and capitalise on recurring consumer interests.

Build a proprietary dataset connecting cultural trends, nostalgia-driven campaigns and measurable commercial outcomes.

---

**Scope note:** This is the previously discussed concept-level PRD. Detailed implementation specifications, schemas and build plans are outside its scope.
