"use client";

import { useEffect, useState } from "react";
import styles from "./health.module.css";

type Status = "healthy" | "unconfigured" | "unavailable";
type Sample = { checkedAt: string; status: Status };

const maxSamples = 18;
const sampleLabels: Record<Status, string> = {
  healthy: "Operational",
  unconfigured: "Not configured",
  unavailable: "Unavailable",
};

function isSample(value: unknown): value is Sample {
  if (typeof value !== "object" || value === null) return false;

  return (
    "checkedAt" in value &&
    typeof value.checkedAt === "string" &&
    "status" in value &&
    (value.status === "healthy" ||
      value.status === "unconfigured" ||
      value.status === "unavailable")
  );
}

export default function CheckHistory({ name, checkedAt, status }: Sample & { name: string }) {
  const [savedSamples, setSavedSamples] = useState<Sample[]>([]);

  useEffect(() => {
    const key = `reminiscence-health:${name}`;
    try {
      const stored: unknown = JSON.parse(sessionStorage.getItem(key) ?? "[]");
      const previous = Array.isArray(stored) ? stored.filter(isSample) : [];
      const next = [...previous.filter(sample => sample.checkedAt !== checkedAt), { checkedAt, status }]
        .sort((a, b) => a.checkedAt.localeCompare(b.checkedAt))
        .slice(-maxSamples);
      setSavedSamples(next);
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      // The current result is still available when browser storage is blocked.
    }
  }, [name, checkedAt, status]);

  const samples = savedSamples.some(sample => sample.checkedAt === checkedAt)
    ? savedSamples
    : [...savedSamples.slice(1 - maxSamples), { checkedAt, status }];

  return (
    <div className={styles.history}>
      <div className={styles.strip} role="img" aria-label={
        `${name} checks, oldest to newest: ${samples.map(sample => sampleLabels[sample.status]).join(", ")}`
      }>
        {Array.from({ length: maxSamples - samples.length }, (_, index) => (
          <span key={index} />
        ))}
        {samples.map(sample => (
          <span key={sample.checkedAt} data-status={sample.status} title={sampleLabels[sample.status]} />
        ))}
      </div>
      <span className={styles.historyCaption}>
        {samples.length} {samples.length === 1 ? "check" : "checks"} in this tab
      </span>
    </div>
  );
}
