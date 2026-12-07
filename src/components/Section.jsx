import React from "react";

/** Page-wide content width; shared by the hero, every section and the footer. */
export const CONTAINER = "mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10";

/**
 * One block of the single-page site: numbered rule, big title, optional intro.
 * `id` is the anchor the navbar links to (#about, #projects, …).
 */
export default function Section({ id, index, label, title, intro, aside, children, className = "" }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className={`relative scroll-mt-16 py-20 sm:py-24 ${className}`}>
      <div className={CONTAINER}>
        <header className="mb-10 sm:mb-14">
          <div className="flex items-center gap-4 border-t border-line pt-5 font-mono text-xs uppercase tracking-[0.2em]">
            {index != null && <span className="text-accent">{String(index).padStart(2, "0")}</span>}
            {label && <span className="text-fg-subtle">{label}</span>}
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <h2
              id={id ? `${id}-title` : undefined}
              className="font-display text-4xl font-bold leading-[0.95] text-fg sm:text-5xl lg:col-span-7 lg:text-6xl"
            >
              {title}
            </h2>
            {(intro || aside) && (
              <div className="space-y-4 lg:col-span-5">
                {intro && <p className="text-base leading-relaxed text-fg-muted">{intro}</p>}
                {aside}
              </div>
            )}
          </div>
        </header>
        {children}
      </div>
    </section>
  );
}
