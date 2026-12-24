"use client";

import { useState } from "react";
import {
  demandByRevenue,
  groupDemand,
  isRelatedKey,
  summarize,
  topDemand,
  topicDemand,
  type ResponseView,
} from "@/lib/inquiry-dashboard";
import styles from "./inbox.module.css";

const TOP_N = 10;
const TOP_PER_RANGE = 3;
// With only a few responses, bars scaled to the largest count would all be
// full width, so the scale never drops below this.
const MIN_SCALE = 5;

interface Props {
  visible: ResponseView[]; // what the list shows, for the figures
  base: ResponseView[]; // the same without the topic filter, for the chart
  total: number;
  morningCount: number; // unique addresses the morning email goes to
  topicKey: string;
  onPickTopic: (key: string) => void;
}

export function SummaryRail({ visible, base, total, morningCount, topicKey, onPickTopic }: Props) {
  const [by, setBy] = useState<"topics" | "groups">("topics");
  const [showAll, setShowAll] = useState(false);

  const summary = summarize(visible);
  const share = (n: number) => (summary.total ? `${Math.round((n / summary.total) * 100)}%` : null);
  const stats = [
    { label: "Responses", value: summary.total, hint: null },
    { label: "Last 7 days", value: summary.lastWeek, hint: null },
    { label: "On WhatsApp", value: summary.onWhatsapp, hint: share(summary.onWhatsapp) },
    { label: "Left a note", value: summary.withNote, hint: share(summary.withNote) },
    { label: "Morning list", value: morningCount, hint: null },
  ];
  const byRevenue = demandByRevenue(base, TOP_PER_RANGE);

  const items = by === "topics" ? topicDemand(base) : groupDemand(base);
  const scale = Math.max(MIN_SCALE, ...items.map((i) => i.count));

  const shown = by === "topics" && !showAll ? topDemand(items, TOP_N, topicKey) : items;

  const scope = base.length === total ? `${total}` : `${base.length} of ${total}`;
  const noun = total === 1 ? "response" : "responses";

  return (
    <aside className={styles.rail} aria-label="Summary">
      <dl className={styles.stats}>
        {stats.map((s) => (
          <div key={s.label} className={`${styles.panel} ${styles.stat}`}>
            <dt>{s.label}</dt>
            <dd>
              {s.value}
              {s.hint && <small>{s.hint}</small>}
            </dd>
          </div>
        ))}
      </dl>

      <section className={`${styles.panel} ${styles.demand}`} aria-labelledby="demand-heading">
        <div className={styles.demandHead}>
          <h2 id="demand-heading" className={styles.heading}>Topic demand</h2>
          <div className={styles.seg} role="group" aria-label="Count by">
            {(["topics", "groups"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={by === option} onClick={() => setBy(option)}>
                {option === "topics" ? "Topics" : "Groups"}
              </button>
            ))}
          </div>
        </div>
        <p className={styles.demandSub}>
          {by === "topics" ? "Picks per topic" : "Responses with a pick in each group"}, from {scope} {noun}
        </p>

        {shown.length === 0 ? (
          <p className={styles.noPicks}>No picks to show.</p>
        ) : (
          <ol>
            {shown.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  className={styles.barButton}
                  aria-pressed={item.key === topicKey}
                  onClick={() => onPickTopic(item.key === topicKey ? "" : item.key)}
                >
                  <span className={styles.barLabel}>{item.label}</span>
                  <span className={styles.barTrack}>
                    <span
                      className={isRelatedKey(item.key, topicKey) ? styles.bar : `${styles.bar} ${styles.barDim}`}
                      style={{ "--p": item.count / scale } as React.CSSProperties}
                      aria-hidden="true"
                    />
                    <span className={styles.barValue}>
                      {item.count}
                      <span className="sr-only"> {item.count === 1 ? "response" : "responses"}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        )}

        {by === "topics" && (showAll || items.length > shown.length) && (
          <button
            type="button"
            className={`${styles.btn} ${styles.ghost} ${styles.small} ${styles.more}`}
            aria-expanded={showAll}
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show fewer" : `Show all ${items.length} topics`}
          </button>
        )}
      </section>

      {byRevenue.length > 0 && (
        <section className={`${styles.panel} ${styles.demand}`} aria-labelledby="revenue-heading">
          <div className={styles.demandHead}>
            <h2 id="revenue-heading" className={styles.heading}>By revenue this year</h2>
          </div>
          <p className={styles.demandSub}>Top {TOP_PER_RANGE} skills in each range</p>
          <dl className={styles.ranges}>
            {byRevenue.map((range) => (
              <div key={range.value}>
                <dt>
                  {range.label} <small>{range.responses}</small>
                </dt>
                {range.top.length === 0 ? (
                  <dd>No skills picked</dd>
                ) : (
                  range.top.map((item) => (
                    <dd key={item.key}>
                      <span>{item.label}</span>
                      <span>{item.count}</span>
                    </dd>
                  ))
                )}
              </div>
            ))}
          </dl>
        </section>
      )}
    </aside>
  );
}
