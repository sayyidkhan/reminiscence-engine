import { readTrends } from "../lib/trends";

export const dynamic = "force-dynamic";

export default async function Home() {
  const result = await readTrends();

  return (
    <main>
      <header>
        <p className="brand">Reminiscence Engine</p>
        <h1>Trend catalogue</h1>
        <p className="intro">
          Explore throwback themes for seasonal campaigns.
        </p>
        <a className="brand" href="/campaign">Draft a campaign</a>
      </header>

      {result.status === "unconfigured" && (
        <p className="notice">
          Add the Supabase URL and publishable key to load the catalogue.
        </p>
      )}
      {result.status === "unavailable" && (
        <p className="notice">
          Could not load the catalogue from Supabase. Check the connection and
          confirm the catalogue migration has run.
        </p>
      )}
      {result.status === "connected" && (
        <section aria-label="Catalogue results">
          <p className="status">Connected to Supabase</p>
          {result.trends.length === 0 ? (
            <p className="notice">The catalogue has no entries yet.</p>
          ) : (
            <>
              <p className="sample">Demo themes for exploring the catalogue.</p>
              <ul className="trends">
                {result.trends.map((trend) => (
                  <li key={trend.slug}>
                    <p className="year">{trend.era_year}</p>
                    <h2>{trend.name}</h2>
                    <p>{trend.description}</p>
                    <a href={"/campaign?trend=" + encodeURIComponent(trend.slug)}>Draft a campaign</a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </main>
  );
}
