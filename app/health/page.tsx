import { PageLink } from "../page-transition";
import type { Metadata } from "next";
import { checkConnections } from "../../lib/health";
import CheckHistory from "./check-history";
import styles from "./health.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Service status | Reminiscence Engine",
  robots: { index: false, follow: false },
};

const statusLabels = {
  healthy: "Operational",
  unconfigured: "Not configured",
  unavailable: "Unavailable",
};

const checkedAtFormat = new Intl.DateTimeFormat("en-SG", {
  timeZone: "Asia/Singapore",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export default async function HealthPage() {
  const checks = await checkConnections();
  const checkedAt = new Date();
  const timestamp = checkedAt.toISOString();
  const healthyCount = checks.filter(({ status }) => status === "healthy").length;
  const overallStatus = checks.some(({ status }) => status === "unavailable")
    ? "unavailable"
    : healthyCount === checks.length
      ? "healthy"
      : "unconfigured";
  const summary = {
    healthy: "All connections operational",
    unavailable: "Connection issues detected",
    unconfigured: "Connection setup required",
  }[overallStatus];

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <nav className={styles.shell} aria-label="Status navigation">
          <div className={styles.brand}>
            <img src="/cassette-ghost.svg" alt="" width="32" height="32" />
            <span>Reminiscence Engine</span>
          </div>
          <PageLink className={styles.back} href="/">
            Back to app <span aria-hidden="true">↗</span>
          </PageLink>
        </nav>
      </header>

      <main className={`${styles.shell} ${styles.content}`}>
        <section className={styles.summary} data-status={overallStatus} aria-labelledby="overall-status">
          <div>
            <p className={styles.eyebrow}>System status</p>
            <h1 id="overall-status">{summary}</h1>
            <p className={styles.intro}>Live connection checks for OpenAI and Supabase.</p>
          </div>
          <div className={styles.total}>
            <strong>{healthyCount}<span> / {checks.length}</span></strong>
            <span>Connections healthy</span>
          </div>
        </section>

        <div className={styles.toolbar}>
          <p>Last checked <time dateTime={timestamp}>{checkedAtFormat.format(checkedAt)} SGT</time></p>
          <form action="/health" method="get">
            <button className={styles.refresh} type="submit">
              <span aria-hidden="true">↻</span> Refresh checks
            </button>
          </form>
        </div>

        <section aria-labelledby="service-heading">
          <h2 className={styles.serviceHeading} id="service-heading">Services</h2>
          <ul className={styles.services}>
            {checks.map(({ name, status, detail, latencyMs }) => (
              <li className={styles.service} key={name}>
                <div className={styles.serviceHeader}>
                  <div>
                    <h3>{name}</h3>
                    <p>{detail}</p>
                  </div>
                  <span className={styles.badge} data-status={status}>{statusLabels[status]}</span>
                </div>
                <div className={styles.serviceMetrics}>
                  <CheckHistory name={name} status={status} checkedAt={timestamp} />
                  {latencyMs !== null && (
                    <span className={styles.latency} title="Latest response time">{latencyMs} ms</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
