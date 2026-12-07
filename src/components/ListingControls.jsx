import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";

/** "Browse all" link under a home-page section. */
export function ViewAllLink({ to, children, total }) {
  return (
    <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      {total != null && (
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">{total} in total</p>
      )}
      <Link
        to={to}
        className="neo-outline group ml-auto inline-flex items-center gap-2 px-4 py-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg transition-colors hover:text-accent"
      >
        {children}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/** Small "back to the home page section" link for the full listing pages. */
export function BackHomeLink({ hash }) {
  return (
    <Link
      to={{ pathname: "/", hash }}
      className="inline-flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-muted transition-colors hover:text-accent"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      Home
    </Link>
  );
}

/**
 * Results on the left, sticky search-and-filter panel on the right. On phones the panel sits
 * above the results with the filters folded behind a "Filters" toggle, so results stay close.
 */
export function ListingLayout({ search, filters, activeFilters = 0, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="min-w-0 lg:col-span-8">{children}</div>
      <aside aria-label="Search and filter" className="order-first lg:order-none lg:col-span-4">
        <div className="space-y-4 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:space-y-8 lg:overflow-y-auto lg:pb-2 lg:pr-2">
          {search}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="neo-outline flex w-full items-center justify-between px-3.5 py-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-muted lg:hidden"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" />
              Filters{activeFilters > 0 && <span className="text-accent">· {activeFilters}</span>}
            </span>
            <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
          <div className={`${open ? "block" : "hidden"} space-y-8 pt-2 lg:block lg:pt-0`}>{filters}</div>
        </div>
      </aside>
    </div>
  );
}

export function SearchField({ value, onChange, placeholder, label }) {
  return (
    <div>
      <label htmlFor="listing-search" className="mb-2 block font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
        <input
          id="listing-search"
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-control border-2 border-line bg-surface-2 py-2.5 pl-10 pr-9 text-sm text-fg outline-none transition-all placeholder:text-fg-faint focus:border-accent [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-fg-subtle transition-colors hover:text-fg"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

const chip = (active) =>
  `${active ? "neo-btn" : "neo-outline text-fg-muted hover:text-fg"} inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[0.6875rem] transition-colors`;

/**
 * Single-choice chips with counts. `options` is [[value, count], …], most useful first;
 * only the first `max` show until "+N more" is pressed (the selected one always shows).
 */
export function FilterGroup({ title, options, value, onChange, allLabel = "All", max = 10 }) {
  const [expanded, setExpanded] = useState(false);
  if (options.length < 2) return null;
  const visible = expanded ? options : options.filter(([v], i) => i < max || v === value);
  const hidden = options.length - visible.length;
  return (
    <div role="group" aria-label={title}>
      <p className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">{title}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!value} onClick={() => onChange("")} className={chip(!value)}>
          {allLabel}
        </button>
        {visible.map(([v, count]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(value === v ? "" : v)} className={chip(value === v)}>
            {v}
            <span className={value === v ? "opacity-80" : "text-fg-faint"}>{count}</span>
          </button>
        ))}
        {(hidden > 0 || expanded) && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="px-2 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-subtle underline decoration-line underline-offset-4 transition-colors hover:text-accent"
          >
            {expanded ? "Show fewer" : `+${hidden} more`}
          </button>
        )}
      </div>
    </div>
  );
}

/** "Showing 4 of 15" plus a reset link when anything is filtered. */
export function ResultSummary({ shown, total, noun, active, onReset }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 font-mono text-[0.6875rem] uppercase tracking-[0.16em]">
      <span className="text-fg-subtle" aria-live="polite">
        {active ? `Showing ${shown} of ${total} ${noun}` : `${total} ${noun}`}
      </span>
      {active && (
        <button type="button" onClick={onReset} className="text-accent transition-colors hover:underline">
          Clear filters
        </button>
      )}
    </div>
  );
}

/** Empty state for a search with no results. */
export function NoResults({ children, onReset }) {
  return (
    <div className="neo-outline px-6 py-16 text-center">
      <p className="font-mono text-sm text-fg-subtle">{children}</p>
      <button type="button" onClick={onReset} className="mt-3 font-mono text-sm text-accent hover:underline">
        Clear filters
      </button>
    </div>
  );
}

/** Lower-cased haystack check: every word of the query must appear somewhere. */
export function matchesQuery(query, ...fields) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = fields.filter(Boolean).join(" ").toLowerCase();
  return words.every((w) => text.includes(w));
}

/** Count values (each item may contribute several) and sort by count, then name. */
export function countValues(items, getValues) {
  const counts = new Map();
  items.forEach((item) => [].concat(getValues(item) || []).forEach((v) => v && counts.set(v, (counts.get(v) || 0) + 1)));
  return [...counts].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}
