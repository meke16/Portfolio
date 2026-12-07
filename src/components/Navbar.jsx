import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

/**
 * A link to a home-page section: a plain #anchor on the home page (native smooth scroll),
 * an in-app link to /#id from the full listing pages.
 */
export function SectionLink({ id, onHome = true, ...props }) {
  return onHome ? <a href={`#${id}`} {...props} /> : <Link to={{ pathname: "/", hash: `#${id}` }} {...props} />;
}

const ICONS = {
  home: <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />,
  about: <path d="M13 16h-1v-4h-1m1-4h.01M12 20a8 8 0 100-16 8 8 0 000 16z" />,
  experience: <path d="M9 6V5a2 2 0 012-2h2a2 2 0 012 2v1m-7 0h8a2 2 0 012 2v10a2 2 0 01-2 2H9a2 2 0 01-2-2V8a2 2 0 012-2z" />,
  skills: <path d="M12 6l2.25 4.5L19 11l-3.5 3.25L16.5 19 12 16.75 7.5 19l1-4.75L5 11l4.75-.5L12 6z" />,
  projects: <><path d="M4 7a2 2 0 012-2h3l2 2h7a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2V7z" /><path d="M8 13h8" /></>,
  blog: <><path d="M7 7h10M7 12h10M7 17h6" /><path d="M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" /></>,
  testimonials: <><path d="M7 8h10M7 12h7M7 16h4" /><path d="M5 4h14a1 1 0 011 1v14l-3-2-3 2-3-2-3 2-3-2V5a1 1 0 011-1z" /></>,
  contact: <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />,
};

function NavIcon({ id }) {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[id]}
    </svg>
  );
}

/** Scroll position as 0–1 plus whether the user is scrolling down. */
function useScrollState() {
  const [state, setState] = useState({ progress: 0, scrolled: false, goingDown: false, atBottom: false });
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setState({
        progress: max > 0 ? Math.min(1, y / max) : 0,
        scrolled: y > 20,
        goingDown: y > last + 4 ? true : y < last - 4 ? false : undefined,
        atBottom: max > 0 && y >= max - 2,
      });
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return state;
}

export function Navbar({ sections = [], activeId = "home", onHome = true }) {
  const navRef = useRef(null);
  const [indicator, setIndicator] = useState(null);
  const [mobileHidden, setMobileHidden] = useState(false);
  const { progress, scrolled, goingDown, atBottom } = useScrollState();

  // Bottom bar on phones: tuck away while reading down, return on scroll up.
  // Always hidden at the very end so it never covers the footer name.
  useEffect(() => {
    if (atBottom || (goingDown === true && scrolled)) setMobileHidden(true);
    else if (goingDown === false || !scrolled) setMobileHidden(false);
  }, [goingDown, scrolled, atBottom]);

  // Slide the highlight under the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const link = navRef.current?.querySelector(`[data-nav-id="${activeId}"]`);
      if (link) setIndicator({ left: link.offsetLeft, width: link.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeId, sections]);

  return (
    <>
      <ThemeToggle />

      {/* Reading progress */}
      <div className="fixed inset-x-0 top-0 z-[60] h-0.5" aria-hidden="true">
        <div className="h-full origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
      </div>

      {/* ── Desktop ─────────────────────────────────────── */}
      <nav
        aria-label="Sections"
        className={`fixed left-0 top-0 z-50 hidden w-full transition-all duration-300 lg:block ${scrolled ? "pt-2" : "pt-4"}`}
      >
        <div className="flex justify-center px-4">
          <div
            ref={navRef}
            className="relative flex items-center gap-0.5 rounded-card border border-line bg-surface/80 px-1.5 py-1.5 shadow-premium-lg backdrop-blur-xl"
          >
            {indicator && (
              <span
                className="absolute top-1.5 h-[calc(100%-12px)] rounded-control border border-accent/25 bg-accent/12 transition-all duration-300 ease-out"
                style={{ left: indicator.left, width: indicator.width }}
                aria-hidden="true"
              />
            )}
            {sections.map((s) => {
              const active = s.id === activeId;
              return (
                <SectionLink
                  key={s.id}
                  id={s.id}
                  onHome={onHome}
                  data-nav-id={s.id}
                  aria-current={active ? "true" : undefined}
                  className={`group relative z-10 flex items-center gap-2 rounded-control px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    active ? "text-fg" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  <span className={`transition-colors ${active ? "text-accent" : "group-hover:text-accent"}`}>
                    <NavIcon id={s.id} />
                  </span>
                  {s.label}
                </SectionLink>
              );
            })}
          </div>
        </div>
      </nav>

      {/* ── Mobile bottom bar ───────────────────────────── */}
      <nav
        aria-label="Sections"
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-300 ease-out lg:hidden ${
          mobileHidden ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="mx-3 mb-3 flex items-center gap-1 overflow-x-auto rounded-card border border-line bg-surface/90 px-1 py-1.5 shadow-premium-lg backdrop-blur-xl [scrollbar-width:none]">
          {sections.map((s) => {
            const active = s.id === activeId;
            return (
              <SectionLink
                key={s.id}
                id={s.id}
                onHome={onHome}
                aria-current={active ? "true" : undefined}
                className="relative flex min-w-[68px] flex-col items-center justify-center rounded-control px-2 py-2"
              >
                {active && <span className="absolute -top-0.5 left-1/2 h-0.5 w-8 -translate-x-1/2 bg-accent" aria-hidden="true" />}
                <span className={active ? "text-accent" : "text-fg-subtle"}>
                  <NavIcon id={s.id} />
                </span>
                <span className={`mt-0.5 text-[0.625rem] font-medium ${active ? "text-accent" : "text-fg-subtle"}`}>{s.label}</span>
              </SectionLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}

export default Navbar;
