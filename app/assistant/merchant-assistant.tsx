"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AssistantReply, SeasonSummary } from "../../lib/assistant-types";
import { readSeasons, summarizeSeason } from "../../lib/seasons";
import { SeasonReview } from "../campaign/season-review";
import styles from "./assistant.module.css";

const suggestions = ["Which throwback trends are people looking up?", "Help me brainstorm a shop promotion."];
type Turn = { question: string; reply: AssistantReply };
type SavedSummary = { id: string; title: string; summary: SeasonSummary };

export function MerchantAssistant() {
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sending, setSending] = useState("");
  const pending = Boolean(sending);
  const [error, setError] = useState("");
  const [seasons, setSeasons] = useState<SavedSummary[]>([]);
  const [seasonId, setSeasonId] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [review, setReview] = useState<number | null>(null);
  const active = useRef<AbortController | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const latestReply = useRef<HTMLHeadingElement>(null);
  const outgoing = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mounted = true;
    readSeasons().then(rows => {
      if (!mounted) return;
      setSeasons(rows.sort((a,b) => b.start.localeCompare(a.start)).map(s => {
        const r = summarizeSeason(s);
        return { id: s.id, title: s.draft.title, summary: { trend: s.trendName, start: s.start, end: s.end,
          loggedDays: r.count, visitChange: r.visitChange, salesChangeCents: r.salesChange,
          campaignCostCents: r.costs, contributionCents: r.contribution } };
      }));
    }).catch(() => { if (mounted) setStorageError(true); });
    return () => { mounted = false; active.current?.abort(); };
  }, []);
  useEffect(() => { if (turns.length) latestReply.current?.focus(); }, [turns]);
  useEffect(() => { if (sending) outgoing.current?.scrollIntoView({ block: "nearest" }); }, [sending]);
  useEffect(() => { if (review !== null) document.getElementById("review-title")?.focus(); }, [review]);

  async function send(text: string) {
    const message = text.trim();
    if (active.current || message.length < 2) return;
    const controller = new AbortController();
    active.current = controller;
    setSending(message); setQuestion(""); setError("");
    try {
      const history = turns.slice(-4).map(({ question, reply }) => {
        const draft = reply.proposal;
        const context = draft ? "\nReviewed proposal: " + JSON.stringify({ trend: draft.trend, brief: draft.brief, draft: draft.draft }) : "";
        return { question, answer: (reply.answer + context).slice(0, 4000) };
      });
      const response = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" },
        signal: controller.signal, body: JSON.stringify({ question: message, history, season: seasons.find(s => s.id === seasonId)?.summary ?? null }) });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "The assistant is unavailable. Try again.");
      setReview(null); setTurns(previous => [...previous, { question: message, reply: data }]);
    } catch (cause) {
      setQuestion(message);
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Could not reach the assistant. Try again.");
    } finally { active.current = null; setSending(""); }
  }

  return <main className={styles.page}>
    <header className={styles.heading}><h1>Chat with Reminiscence<span>.</span></h1>
      {!turns.length && !pending && <p>What’s on your mind? We can look up a trend or talk through an idea for your shop.</p>}
    </header>
    {turns.map(({ question, reply }, index) => <article key={index} className={styles.turn}>
      <p className={styles.question}><span className="archive-sr-only">You said </span>{question}</p>
      <h2 ref={index === turns.length - 1 ? latestReply : undefined} tabIndex={-1}>{reply.proposal?.draft.title ?? "Reminiscence"}</h2>
      <p className={styles.answer}>{reply.answer}</p>
      {reply.proposal && review !== index && <dl className={styles.preview}><dt>What customers do</dt><dd>{reply.proposal.draft.challenge}</dd><dt>What they get</dt><dd>{reply.proposal.draft.reward}</dd></dl>}
      {!!reply.actions.length && <details className={styles.sources}><summary>Research and sources</summary>
        <ul>{reply.actions.map(action => <li key={action}>{action}</li>)}</ul>
        {reply.references.map(({ slug, name, evidence }) => <section key={slug}>
          <Link href={"/analytics/" + encodeURIComponent(slug)}>{name} report</Link>
          <p>{evidence.description}. <a href={evidence.source}>Wikimedia data</a></p>
          {evidence.local && <p>Singapore, {evidence.local.year} · {evidence.local.observation} <a href={evidence.local.url}>{evidence.local.publisher}</a></p>}
        </section>)}</details>}
      {reply.proposal && index === turns.length - 1 && (review === index
        ? <SeasonReview {...reply.proposal} source="Assistant draft" />
        : <button className={styles.primary} type="button" onClick={() => setReview(index)}>Review campaign draft →</button>)}
    </article>)}
    {pending && <div ref={outgoing} className={styles.turn}><p className={styles.question}>{sending}</p><p role="status">Reminiscence is thinking…</p></div>}
    <form className={styles.composer} onSubmit={event => { event.preventDefault(); void send(question); }}>
      <label className="archive-sr-only" htmlFor="merchant-question">Message Reminiscence</label>
      <textarea id="merchant-question" ref={textarea} rows={2} maxLength={1800} minLength={2} required disabled={pending}
        placeholder={turns.length ? "Ask a follow-up…" : "Message Reminiscence…"}
        onKeyDown={e => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) {
            e.preventDefault();
            void send(question);
          }
        }}
        value={question} onChange={e => setQuestion(e.target.value)} />
      {!!seasons.length && <details className={styles.season}><summary>{seasonId ? "Campaign attached" : "Attach a campaign"}</summary><label>Campaign summary
        <select value={seasonId} disabled={pending} onChange={e => setSeasonId(e.target.value)}><option value="">None</option>
          {seasons.map(s => <option key={s.id} value={s.id}>{s.title} · {s.summary.start}</option>)}</select></label></details>}
      {storageError && <small>Season summaries are unavailable in this browser.</small>}
      <div className={styles.controls}>
        {pending ? <button type="button" onClick={() => active.current?.abort()}>Stop reply</button>
          : <button className={styles.primary} type="submit" disabled={question.trim().length < 2}>Send ↑</button>}
        {!!turns.length && !pending && <button type="button" onClick={() => { setTurns([]); setQuestion(""); setSeasonId(""); setReview(null); setError(""); textarea.current?.focus(); }}>New conversation</button>}
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
    {!turns.length && !pending && <div className={styles.suggestions}>{suggestions.map(text =>
      <button type="button" key={text} onClick={() => void send(text)}>{text}</button>)}</div>}
    <p className={styles.note}>Messages, recent replies and any attached campaign totals are shared with OpenAI.</p>
    {!turns.length && !pending && <Link className={styles.exampleLink} href="/campaign/example">See a café campaign example →</Link>}
  </main>;
}
