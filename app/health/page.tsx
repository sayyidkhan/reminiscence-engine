import type { Metadata } from "next";
import { checkConnections } from "../../lib/health";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Connection health | Reminiscence Engine",
  robots: { index: false, follow: false },
};

const statusLabels = {
  healthy: "Healthy",
  unconfigured: "Not configured",
  unavailable: "Unavailable",
};

export default async function HealthPage() {
  const checks = await checkConnections();
  const checkedAt = new Date();

  return (
    <main>
      <header>
        <a className="brand" href="/">Reminiscence Engine</a>
        <h1>Connection health</h1>
        <p className="intro">
          Last checked at{" "}
          <time dateTime={checkedAt.toISOString()}>
            {checkedAt.toISOString().slice(11, 19)} UTC
          </time>
        </p>
      </header>

      <ul className="health-checks" aria-label="Connection results">
        {checks.map(({ name, status, detail, latencyMs }) => (
          <li key={name}>
            <h2>{name}</h2>
            <p className="health-status" data-status={status}>
              {statusLabels[status]}
              {latencyMs !== null && <span className="health-latency"> · {latencyMs} ms</span>}
            </p>
            <p>{detail}</p>
          </li>
        ))}
      </ul>

      <form action="/health" method="get">
        <button className="health-refresh" type="submit">Check again</button>
      </form>
    </main>
  );
}
