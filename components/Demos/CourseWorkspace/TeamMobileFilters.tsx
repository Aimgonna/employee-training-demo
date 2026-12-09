"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { Readiness } from "@/lib/onboarding/workspace/readiness";
import { Icon } from "./ui";
import s from "./TeamMobileFilters.module.scss";

export type TeamFilters = {
  status: Readiness | "all";
  location: string;
  sort: "attention" | "progress" | "name";
};

const defaults: TeamFilters = { status: "all", location: "all", sort: "attention" };

type Option<T extends string> = { value: T; label: string; count?: number };

export function TeamMobileFilters({
  query, onQueryChange, value, onApply, statuses, locations, sorts,
  resultCount, totalCount, countResults,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  value: TeamFilters;
  onApply: (value: TeamFilters) => void;
  statuses: Option<TeamFilters["status"]>[];
  locations: Option<string>[];
  sorts: Option<TeamFilters["sort"]>[];
  resultCount: number;
  totalCount: number;
  countResults: (value: TeamFilters) => number;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(value);
  const [open, setOpen] = useState(false);
  const activeCount = Number(value.status !== "all") + Number(value.location !== "all") + Number(value.sort !== "attention");
  const summary = [
    value.status !== "all" && statuses.find((option) => option.value === value.status)?.label,
    value.location !== "all" && value.location,
    value.sort !== "attention" && sorts.find((option) => option.value === value.sort)?.label,
  ].filter(Boolean).join(" · ");
  const previewCount = countResults(draft);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    // Close the mobile sheet if the workspace grows into its desktop layout.
    const observer = new ResizeObserver(() => {
      if (getComputedStyle(element).display === "none") dialog.current?.close();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function choices<K extends keyof TeamFilters>(key: K, title: string, options: Option<TeamFilters[K]>[]) {
    return (
      <fieldset className={s.group}>
        <legend>{title}</legend>
        <div className={key === "sort" ? s.sortOptions : s.options}>
          {options.map((option) => (
            <label key={option.value} className={s.choice}>
              <input
                type="radio"
                name={`${id}-${key}`}
                value={option.value}
                checked={draft[key] === option.value}
                onChange={() => setDraft((previous) => ({ ...previous, [key]: option.value }))}
              />
              <span>{option.label}</span>
              {option.count !== undefined && <small>{option.count}</small>}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div ref={root} className={s.mobile}>
      <div className={s.toolbar}>
        <label className={s.search}>
          <Icon name="search" size={16} />
          <span className="sr-only">Search people</span>
          <input type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search people" />
        </label>
        <button
          type="button"
          className={s.filterButton}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={`${id}-dialog`}
          onClick={() => {
            setDraft({ ...value });
            dialog.current?.showModal();
            setOpen(true);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 7h9m4 0h3M4 17h3m4 0h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="15" cy="7" r="2" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="9" cy="17" r="2" stroke="currentColor" strokeWidth="1.6" />
          </svg>
          Filters
          {activeCount > 0 && <span className={s.badge}>{activeCount}</span>}
        </button>
      </div>
      <div className={s.summary}>
        <strong aria-live="polite">{resultCount} of {totalCount} people</strong>
        <span title={summary}>{summary}</span>
        {activeCount > 0 && <button type="button" onClick={() => onApply(defaults)}>Clear</button>}
      </div>

      <dialog
        ref={dialog}
        id={`${id}-dialog`}
        className={s.sheet}
        aria-labelledby={`${id}-title`}
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          // Keep the tab loop inside this sheet, including when rendered in an iframe.
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          const focused = event.currentTarget.ownerDocument.activeElement;
          if (event.shiftKey && focused === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && focused === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <form className={s.panel} onSubmit={(event) => {
          event.preventDefault();
          onApply(draft);
          dialog.current?.close();
        }}>
          <header className={s.header}>
            <h2 id={`${id}-title`}>Filter &amp; sort</h2>
            <button type="button" aria-label="Close filters" onClick={() => dialog.current?.close()}><Icon name="x" size={20} /></button>
          </header>
          <div className={s.body}>
            {choices("status", "Readiness", statuses)}
            {choices("location", "Location", locations)}
            {choices("sort", "Sort by", sorts)}
          </div>
          <footer className={s.footer}>
            <button type="button" className={s.reset} onClick={() => setDraft({ ...defaults })}>Reset</button>
            <button type="submit" className={s.apply}>Show {previewCount} {previewCount === 1 ? "person" : "people"}</button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}
