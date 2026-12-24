"use client";

import {
  dayBucket,
  leadTopic,
  noteSnippet,
  uniqueEmails,
  type ResponseView,
} from "@/lib/inquiry-dashboard";
import { Icon } from "./Icon";
import styles from "./inbox.module.css";

interface Props {
  rows: ResponseView[];
  selectedId: string | null;
  topicKey: string;
  query: string;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onSelect: (id: string, openSheet: boolean) => void;
  onCopyEmails: (emails: string[]) => void;
  onClear: () => void;
}

export function ResponseList({ rows, selectedId, topicKey, query, scrollRef, onSelect, onCopyEmails, onClear }: Props) {
  const emails = uniqueEmails(rows);
  const buckets = new Map<string, ResponseView[]>();
  for (const row of rows) {
    const name = dayBucket(row.daysAgo);
    buckets.set(name, [...(buckets.get(name) ?? []), row]);
  }

  // Up/Down walks the list and keeps the detail pane in step.
  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("button[data-id]")];
    const i = buttons.indexOf(e.target as HTMLButtonElement);
    if (i === -1) return;
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
    if (next === undefined || !buttons[next]) return;
    e.preventDefault();
    buttons[next].focus();
    onSelect(buttons[next].dataset.id!, false);
  }

  return (
    <section className={`${styles.panel} ${styles.list}`} aria-labelledby="list-heading">
      <div className={styles.listHead}>
        <h2 id="list-heading" className={styles.heading}>
          {rows.length} {rows.length === 1 ? "response" : "responses"}
        </h2>
        <button
          type="button"
          className={`${styles.btn} ${styles.small}`}
          disabled={emails.length === 0}
          onClick={() => onCopyEmails(emails)}
        >
          <Icon name="copy" />
          Copy {emails.length} {emails.length === 1 ? "email" : "emails"}
        </button>
      </div>

      <div className={styles.listScroll} ref={scrollRef} onKeyDown={onKeyDown}>
        {rows.length === 0 ? (
          <div className={styles.empty}>
            <p>No one matches these filters.</p>
            <button type="button" className={`${styles.btn} ${styles.small}`} onClick={onClear}>
              Clear filters
            </button>
          </div>
        ) : (
          [...buckets].map(([name, items]) => (
            <section key={name}>
              <h3 className={styles.day}>
                {name} · {items.length}
              </h3>
              <ul className={styles.rows}>
                {items.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      className={styles.row}
                      data-id={r.id}
                      aria-current={r.id === selectedId}
                      onClick={() => onSelect(r.id, true)}
                    >
                      <span className={styles.rowTop}>
                        <span className={styles.rowName}>{r.name}</span>
                        {r.draft ? (
                          <span className={`${styles.rowFlag} ${styles.draftFlag}`}>Draft</span>
                        ) : (
                          !r.whatsapp && <span className={styles.rowFlag}>Email only</span>
                        )}
                        <time className={styles.rowTime} dateTime={r.sentAt}>
                          {r.daysAgo <= 1 ? r.timeLabel : r.dayLabel}
                        </time>
                      </span>
                      <span className={styles.rowTopics}>
                        <span>{leadTopic(r, topicKey) ?? "No topics recorded"}</span>
                        {r.topics.length > 1 && <span>+{r.topics.length - 1} more</span>}
                      </span>
                      {r.note && <span className={styles.rowNote}>{noteSnippet(r.note, query)}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </section>
  );
}
