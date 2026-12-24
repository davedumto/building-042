"use client";

import { useEffect, useRef, useState } from "react";
import {
  NO_FILTERS,
  filterBase,
  groupKey,
  hasActiveFilters,
  matchesTopicKey,
  type ResponseFilters,
  type ResponseView,
} from "@/lib/inquiry-dashboard";
import { INQUIRY_GROUPS } from "@/lib/site";
import { logout } from "../actions";
import { Icon } from "./Icon";
import { ResponseDetail } from "./ResponseDetail";
import { ResponseList } from "./ResponseList";
import { SummaryRail } from "./SummaryRail";
import styles from "./inbox.module.css";

const PHONE = "(max-width: 767px)";
const NARROW = "(max-width: 1179px)"; // no room for all three panes
const DATE_RANGES = [
  { label: "All time", days: "" },
  { label: "Today", days: "1" },
  { label: "Last 7 days", days: "7" },
  { label: "Last 30 days", days: "30" },
];
const STATUSES = [
  { label: "All responses", value: "" },
  { label: "Submitted", value: "submitted" },
  { label: "Drafts", value: "draft" },
] as const;
const FORM_KEYS = new Set<string>(
  INQUIRY_GROUPS.flatMap((g) => [groupKey(g.title), ...g.topics]),
);

export function InquiryInbox({ rows, morningCount }: { rows: ResponseView[]; morningCount: number }) {
  const [filters, setFilters] = useState<ResponseFilters>(NO_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"people" | "summary">("people");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const base = filterBase(rows, filters);
  const visible = base.filter((r) => matchesTopicKey(r, filters.topicKey));
  // Falls back to the newest match when the chosen row is filtered out.
  const selected = visible.find((r) => r.id === selectedId) ?? visible[0];
  const position = selected ? visible.indexOf(selected) : -1;
  const active = hasActiveFilters(filters);
  const latest = rows.find((r) => !r.draft); // a draft is still being typed

  function update(change: Partial<ResponseFilters>) {
    setFilters((current) => ({ ...current, ...change }));
    listRef.current?.scrollTo({ top: 0 });
  }
  const clear = () => update(NO_FILTERS);

  function select(id: string, openSheet: boolean) {
    setSelectedId(id);
    if (openSheet && window.matchMedia(PHONE).matches) setSheetOpen(true);
  }

  function pickTopic(key: string) {
    update({ topicKey: key });
    // On narrow screens the list is on the other view, so go there.
    if (key && window.matchMedia(NARROW).matches) setView("people");
  }

  function jump(id: string) {
    if (!visible.some((r) => r.id === id)) clear();
    setSelectedId(id);
  }

  async function copy(text: string, done: string) {
    let message = done;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      message = "Could not copy. Select the text and copy it by hand.";
    }
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 1800);
  }

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  // A newly chosen response starts at its top, and stays in view in the list.
  useEffect(() => {
    detailRef.current?.scrollTo({ top: 0 });
    sheetRef.current?.scrollTo({ top: 0 });
    if (!window.matchMedia(PHONE).matches) {
      listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
    }
  }, [selected?.id]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    if (sheetOpen && !sheet.open) sheet.showModal();
    if (!sheetOpen && sheet.open) sheet.close();
  }, [sheetOpen]);

  // Widening past phone size puts the detail pane back, so drop the sheet.
  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    const onChange = () => !phone.matches && setSheetOpen(false);
    phone.addEventListener("change", onChange);
    return () => phone.removeEventListener("change", onChange);
  }, []);

  // "/" jumps to the search box.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
      if ((e.target as HTMLElement).closest("input, select, textarea, dialog")) return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const detail = (onBack?: () => void) =>
    selected && (
      <ResponseDetail
        response={selected}
        position={position}
        count={visible.length}
        sameEmail={
          selected.email
            ? rows.filter((o) => o.id !== selected.id && o.email.toLowerCase() === selected.email.toLowerCase())
            : []
        }
        onBack={onBack}
        onStep={(delta) => setSelectedId(visible[position + delta].id)}
        onCopy={copy}
        onJump={jump}
      />
    );

  const toastBox = (shown: boolean) => (
    <div className={shown && toast ? `${styles.toast} ${styles.toastShow}` : styles.toast} role="status">
      {shown ? toast : ""}
    </div>
  );

  return (
    <main className={styles.app}>
      <header className={styles.appbar}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG */}
        <img src="/velu-logo-ink.svg" alt="Velu" className={styles.logo} />
        <span className={styles.divider} aria-hidden="true" />
        <h1 className={styles.title}>Inquiries</h1>
        <span className={styles.tag}>Admin</span>
        <span className={styles.spacer} />
        {latest && (
          <span className={styles.latest}>
            Latest response {latest.daysAgo === 0 ? "today" : latest.dayLabel}, {latest.timeLabel}
          </span>
        )}
        {/* A file download, so a plain anchor rather than a client route. */}
        <a href="/admin/inquiries/export" className={`${styles.btn} ${styles.primary} ${styles.limeShadow}`}>
          <Icon name="download" />
          <span>
            <span className={styles.wide}>Download </span>CSV
          </span>
        </a>
        <form action={logout}>
          <button type="submit" className={`${styles.btn} ${styles.ghost}`}>Log out</button>
        </form>
      </header>

      {rows.length === 0 ? (
        <p className={`${styles.panel} ${styles.empty} ${styles.blank}`}>
          No responses yet. Share the /inquiry page to start collecting them.
        </p>
      ) : (
        <>
          <div className={styles.filters} role="search" aria-label="Filter responses">
            <label className={styles.search}>
              <span className="sr-only">Search responses</span>
              <Icon name="search" />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search name, email, number, note"
                autoComplete="off"
                value={filters.query}
                onChange={(e) => update({ query: e.target.value })}
              />
              <kbd aria-hidden="true">/</kbd>
            </label>

            <label className={`${styles.select} ${styles.selectDate} ${filters.status ? styles.selectOn : ""}`}>
              <span className="sr-only">Draft or submitted</span>
              <select
                className="dropdown"
                value={filters.status}
                onChange={(e) => update({ status: e.target.value as ResponseFilters["status"] })}
              >
                {STATUSES.map((s) => (
                  <option key={s.label} value={s.value}>{s.label}</option>
                ))}
              </select>
            </label>

            <label className={`${styles.select} ${styles.selectDate} ${filters.maxDaysAgo === null ? "" : styles.selectOn}`}>
              <span className="sr-only">When it was saved or sent</span>
              <select
                className="dropdown"
                value={filters.maxDaysAgo ?? ""}
                onChange={(e) => update({ maxDaysAgo: e.target.value ? Number(e.target.value) : null })}
              >
                {DATE_RANGES.map((d) => (
                  <option key={d.label} value={d.days}>{d.label}</option>
                ))}
              </select>
            </label>

            <label className={`${styles.select} ${styles.selectTopic} ${filters.topicKey ? styles.selectOn : ""}`}>
              <span className="sr-only">Topic</span>
              <select className="dropdown" value={filters.topicKey} onChange={(e) => update({ topicKey: e.target.value })}>
                <option value="">All topics</option>
                {/* A chart bar can pick a topic the form no longer offers. */}
                {filters.topicKey && !FORM_KEYS.has(filters.topicKey) && (
                  <option value={filters.topicKey}>{filters.topicKey.replace(/^g:/, "")}</option>
                )}
                {INQUIRY_GROUPS.map((g) => (
                  <optgroup key={g.title} label={g.title}>
                    <option value={groupKey(g.title)}>Any in {g.title}</option>
                    {g.topics.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            {(
              [
                ["onWhatsapp", "Has WhatsApp"],
                ["withNote", "Has a note"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={styles.chip}
                aria-pressed={filters[key]}
                onClick={() => update({ [key]: !filters[key] })}
              >
                <Icon name="check" />
                {label}
              </button>
            ))}

            <div className={styles.filterMeta}>
              <span role="status">{active ? `Showing ${visible.length} of ${rows.length}` : ""}</span>
              {active && (
                <button
                  type="button"
                  className={`${styles.btn} ${styles.ghost} ${styles.small}`}
                  onClick={() => {
                    clear();
                    searchRef.current?.focus();
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          <div className={styles.views} role="group" aria-label="View">
            {(["people", "summary"] as const).map((option) => (
              <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}>
                {option === "people" ? "People" : "Summary"}
              </button>
            ))}
          </div>

          <div className={styles.layout} data-view={view}>
            <SummaryRail
              visible={visible}
              base={base}
              total={rows.length}
              morningCount={morningCount}
              topicKey={filters.topicKey}
              onPickTopic={pickTopic}
            />
            <ResponseList
              rows={visible}
              selectedId={selected?.id ?? null}
              topicKey={filters.topicKey}
              query={filters.query}
              scrollRef={listRef}
              onSelect={select}
              onCopyEmails={(emails) => copy(emails.join(", "), `${emails.length} ${emails.length === 1 ? "email" : "emails"} copied`)}
              onClear={clear}
            />
            <article ref={detailRef} className={`${styles.panel} ${styles.detail}`} aria-label="Selected response">
              {detail() || <div className={styles.empty}><p>Nothing selected.</p></div>}
            </article>
          </div>
        </>
      )}

      <dialog ref={sheetRef} className={styles.sheet} aria-label="Response" onClose={() => setSheetOpen(false)}>
        {sheetOpen && detail(() => setSheetOpen(false))}
        {toastBox(sheetOpen)}
      </dialog>
      {toastBox(!sheetOpen)}
    </main>
  );
}
