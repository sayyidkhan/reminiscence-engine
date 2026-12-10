import type { Metadata } from "next";
import Link from "next/link";
import { cafeExample } from "../../../lib/cafe-example";
import { SeasonReview } from "../season-review";
import styles from "../campaign.module.css";

export const metadata: Metadata = { title: "Café example | Reminiscence Engine" };

export default function CafeExample() {
  return <main className={styles.page}>
    <header><Link href="/assistant" className={styles.backLink}>← Plan one for my business</Link>
      <h1>A café example</h1><p className="intro">See how a quiet afternoon becomes a bottle-flip promotion. The budget and reward below are illustrative.</p></header>
    <SeasonReview {...cafeExample} source="Example campaign" />
  </main>;
}
