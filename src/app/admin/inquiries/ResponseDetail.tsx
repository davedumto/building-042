"use client";

import { groupOf } from "@/lib/inquiry";
import { prettyPhone, type ResponseView } from "@/lib/inquiry-dashboard";
import { INQUIRY_GROUPS } from "@/lib/site";
import { Icon } from "./Icon";
import styles from "./inbox.module.css";

interface Props {
  response: ResponseView;
  position: number; // index within the filtered list
  count: number;
  sameEmail: ResponseView[]; // other submissions from this address
  onBack?: () => void; // set on the phone sheet
  onStep: (delta: 1 | -1) => void;
  onCopy: (text: string, done: string) => void;
  onJump: (id: string) => void;
}

export function ResponseDetail({ response: r, position, count, sameEmail, onBack, onStep, onCopy, onJump }: Props) {
  const sentDay = r.daysAgo === 0 ? "today" : r.daysAgo === 1 ? "yesterday" : r.longDayLabel;
  const sent = (
    <>
      {r.draft ? "Draft, last saved" : "Sent"} <time dateTime={r.sentAt}>{`${sentDay}, ${r.timeLabel}`}</time>
    </>
  );
  const byGroup = [...INQUIRY_GROUPS.map((g) => g.title as string), "Other"]
    .map((title) => ({ title, topics: r.topics.filter((t) => groupOf(t) === title) }))
    .filter((g) => g.topics.length > 0);

  const copyButton = (value: string, what: "email" | "number") => (
    <button
      type="button"
      className={`${styles.btn} ${styles.ghost} ${styles.iconOnly}`}
      aria-label={`Copy ${what}`}
      title={`Copy ${what}`}
      onClick={() => onCopy(value, what === "email" ? "Email copied" : "Number copied")}
    >
      <Icon name="copy" />
    </button>
  );

  // aria-disabled rather than disabled, so keyboard focus stays on the button
  // when it reaches the first or last response.
  const stepButton = (delta: 1 | -1) => {
    const off = delta < 0 ? position <= 0 : position >= count - 1;
    return (
      <button
        type="button"
        className={`${styles.btn} ${styles.ghost} ${styles.iconOnly}`}
        aria-label={delta < 0 ? "Previous response" : "Next response"}
        aria-disabled={off}
        onClick={() => !off && onStep(delta)}
      >
        <Icon name={delta < 0 ? "prev" : "next"} />
      </button>
    );
  };

  return (
    <>
      <div className={styles.detailBar}>
        {onBack ? (
          <button type="button" className={`${styles.btn} ${styles.ghost} ${styles.small}`} onClick={onBack}>
            <Icon name="prev" />
            Back
          </button>
        ) : (
          <span>{sent}</span>
        )}
        <span className={styles.pager}>
          <span>
            {position + 1} of {count}
          </span>
          {stepButton(-1)}
          {stepButton(1)}
        </span>
      </div>

      <div className={styles.detailBody}>
        <h2 className={styles.name}>{r.name}</h2>
        {onBack && <p className={styles.hint}>{sent}</p>}

        <dl className={styles.contact}>
          <dt>Email</dt>
          {r.email ? (
            <dd>
              <span>{r.email}</span>
              {copyButton(r.email, "email")}
            </dd>
          ) : (
            <dd className={styles.muted}>Not given yet</dd>
          )}
          <dt>WhatsApp</dt>
          {r.phone ? (
            <dd>
              <span>{r.whatsapp ? prettyPhone(r.whatsapp) : r.phone}</span>
              {copyButton(r.whatsapp ?? r.phone, "number")}
            </dd>
          ) : (
            <dd className={styles.muted}>Not given</dd>
          )}
          <dt>Revenue now</dt>
          <dd className={r.revenueNowLabel ? "" : styles.muted}>{r.revenueNowLabel ?? "Not answered"}</dd>
          <dt>Goal next year</dt>
          <dd className={r.revenueGoalLabel ? "" : styles.muted}>{r.revenueGoalLabel ?? "Not answered"}</dd>
          <dt>Morning emails</dt>
          <dd>{r.morning ? "Yes" : "No"}</dd>
        </dl>

        <div className={styles.actions}>
          {r.whatsappHref ? (
            <a className={`${styles.btn} ${styles.primary}`} href={r.whatsappHref} target="_blank" rel="noreferrer">
              <Icon name="chat" />
              Message on WhatsApp
            </a>
          ) : (
            <button type="button" className={styles.btn} disabled>
              <Icon name="chat" />
              {r.phone ? "Number can’t open in WhatsApp" : "No WhatsApp number"}
            </button>
          )}
          {r.emailHref && (
            <a className={r.whatsappHref ? styles.btn : `${styles.btn} ${styles.primary}`} href={r.emailHref}>
              <Icon name="mail" />
              Send email
            </a>
          )}
        </div>
        <p className={styles.hint}>
          {r.whatsappHref ? "Both open" : "Opens"} a draft: “{r.greeting}”
        </p>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>What will help them get there</h3>
          {r.help ? (
            <blockquote className={styles.note}>{r.help}</blockquote>
          ) : (
            <p className={styles.muted}>Not answered.</p>
          )}
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Anything else</h3>
          {r.note ? (
            <blockquote className={styles.note}>{r.note}</blockquote>
          ) : (
            <p className={styles.muted}>They didn’t add a note.</p>
          )}
        </section>

        <section className={styles.section}>
          <h3 className={styles.sectionTitle}>Topics they picked · {r.topics.length}</h3>
          {byGroup.length > 0 ? (
            <dl className={styles.topicGroups}>
              {byGroup.map((g) => (
                <div key={g.title}>
                  <dt>{g.title}</dt>
                  <dd>
                    <ul>
                      {g.topics.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className={styles.muted}>No topics recorded.</p>
          )}
        </section>

        {sameEmail.length > 0 && (
          <p className={styles.again}>
            Same email also sent:
            {sameEmail.map((o) => (
              <button key={o.id} type="button" className={`${styles.btn} ${styles.small}`} onClick={() => onJump(o.id)}>
                {o.dayLabel}, {o.timeLabel}
              </button>
            ))}
          </p>
        )}
      </div>
    </>
  );
}
