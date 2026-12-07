import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import { trackPageView, trackPageDuration } from "../lib/analytics";
import Navbar from "../components/Navbar";
import LoadingScreen from "../components/LoadingScreen";
import { HeroSection } from "../components/HeroSection";
import { AboutPage } from "./AboutPage";
import { WorkExperiencePage } from "./WorkExperiencePage";
import { SkillsPage } from "./SkillsPage";
import { ProjectsPage } from "./ProjectsPage";
import { ContactPage } from "./ContactPage";
import { BlogPage } from "./BlogPage";
import { TestimonialsPage } from "./TestimonialsPage";
import { NotFoundPage } from "./NotFoundPage";
import AllProjectsPage from "./AllProjectsPage";
import AllPostsPage from "./AllPostsPage";
import FloatingContactButton from "../components/FloatingContactButton";
import SiteFooter from "../components/SiteFooter";

// Full listing pages behind the home page's "Browse all" links. `id` is the
// home section they belong to (lit in the navbar while you're there).
const FULL_PAGES = {
  "/projects": { id: "projects", title: "All projects", element: <AllProjectsPage /> },
  "/blog": { id: "blog", title: "All posts", element: <AllPostsPage /> },
};

// One scrolling page. Each entry is a section anchor (#id); `path` keeps the
// old per-section URLs (/about, …) working and names it in analytics.
const SECTIONS = [
  { id: "home", path: "/", label: "Home" },
  { id: "about", path: "/about", label: "About" },
  { id: "experience", path: "/experience", label: "Experience" },
  { id: "skills", path: "/skills", label: "Skills" },
  { id: "projects", path: "/projects", label: "Projects" },
  { id: "blog", path: "/blog", label: "Blog" },
  { id: "testimonials", path: "/testimonials", label: "Testimonials" },
  { id: "contact", path: "/contact", label: "Contact" },
];

const SECTION_CONTENT = {
  about: <AboutPage />,
  experience: <WorkExperiencePage />,
  skills: <SkillsPage />,
  projects: <ProjectsPage />,
  blog: <BlogPage />,
  testimonials: <TestimonialsPage />,
  contact: <ContactPage />,
};

// A section counts as "viewed" for analytics after this much time in view.
const VIEW_DWELL_MS = 1500;

/**
 * The last section whose top has passed 40% of the viewport height; the last
 * section once the page bottom is reached (so the footer keeps "Contact" lit).
 */
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0] || "home");
  useEffect(() => {
    if (!ids.length) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(atBottom ? ids[ids.length - 1] : current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);
  return active;
}

function PublicLayout() {
  const { info, about, projects, skills, testimonials, blogs, workExperience, loading, error, fromCache, reload } =
    useFirestorePortfolio();
  const navigate = useNavigate();
  const location = useLocation();
  const [showWarning, setShowWarning] = useState(false);

  // Hide sections that have nothing to show.
  const sections = useMemo(() => {
    const empty = {
      blog: !blogs?.length,
      testimonials: !testimonials?.length,
      experience: !workExperience?.experiences?.length,
    };
    return SECTIONS.filter((s) => !empty[s.id]);
  }, [blogs?.length, testimonials?.length, workExperience?.experiences?.length]);
  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);

  const fullPage = FULL_PAGES[location.pathname] || null;
  const legacySection = fullPage ? null : SECTIONS.find((s) => s.path === location.pathname);
  const isKnownRoute = Boolean(legacySection || fullPage);
  const scrollActiveId = useActiveSection(loading || fullPage ? [] : sectionIds);
  const activeId = fullPage ? fullPage.id : scrollActiveId;

  useEffect(() => {
    setShowWarning(fromCache);
  }, [fromCache]);

  useEffect(() => {
    if (!info?.name) return;
    document.title = fullPage ? `${fullPage.title} · ${info.name}` : info.name;
  }, [info?.name, fullPage]);

  // Remember where the reader was on the home page, so Back from a full page returns there.
  // (Layout effect: the listener is gone before the shorter page can clamp the scroll.)
  const homeScrollY = useRef(0);
  useLayoutEffect(() => {
    if (fullPage) return undefined;
    const save = () => {
      homeScrollY.current = window.scrollY;
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [fullPage]);

  // In-app moves between the home page and a full page: go to the #hash if there is one,
  // back to the saved spot when returning home, otherwise to the top.
  const previousPath = useRef(location.pathname);
  useLayoutEffect(() => {
    const from = previousPath.current;
    if (from === location.pathname) return;
    previousPath.current = location.pathname;
    const target = location.hash && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
    else if (!fullPage && FULL_PAGES[from]) window.scrollTo(0, homeScrollY.current);
    else window.scrollTo(0, 0);
  }, [location.pathname, location.hash, fullPage]);

  // Old per-section URLs (/projects) and #hash links → one page scrolled to that section.
  // The target stays pinned briefly: live data, fonts and images can still grow
  // the content above it after the first jump.
  const scrolledOnce = useRef(false);
  const pendingScroll = useRef(null); // { id, until }
  const jumpToPending = useCallback(() => {
    const p = pendingScroll.current;
    if (!p || Date.now() > p.until) return;
    document.getElementById(p.id)?.scrollIntoView({ behavior: "instant" });
  }, []);

  useEffect(() => {
    if (loading || scrolledOnce.current || !legacySection) return;
    scrolledOnce.current = true;
    const target = legacySection.id !== "home" ? legacySection.id : location.hash.slice(1);
    if (legacySection.path !== "/") {
      navigate({ pathname: "/", hash: `#${target}` }, { replace: true });
    }
    if (!target) return;

    pendingScroll.current = { id: target, until: Date.now() + 4000 };
    setTimeout(jumpToPending, 0);

    const main = document.querySelector("main");
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(jumpToPending) : null;
    if (main && observer) observer.observe(main);
    const stopEvents = ["wheel", "touchstart", "keydown", "mousedown"];
    const stop = () => {
      pendingScroll.current = null;
      observer?.disconnect();
      clearTimeout(timer);
      stopEvents.forEach((ev) => window.removeEventListener(ev, stop));
    };
    const timer = setTimeout(stop, 4000);
    stopEvents.forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
  }, [loading, legacySection, location.hash, navigate, jumpToPending]);

  // Live data replacing the bundled fallback changes section heights.
  useLayoutEffect(() => {
    jumpToPending();
  }, [jumpToPending, info, about, projects, skills, workExperience, blogs, testimonials]);

  // Analytics: the landing URL counts at once; other sections once each after a short dwell.
  const tracking = useRef({ viewed: new Set(), current: null, since: 0 });
  useEffect(() => {
    if (!isKnownRoute) return;
    tracking.current.viewed.add(location.pathname);
    trackPageView(location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = tracking.current;
    const now = Date.now();
    const flush = () => {
      if (!t.current) return;
      const seconds = (Date.now() - t.since) / 1000;
      if (seconds > 2) trackPageDuration(t.current, seconds);
    };
    flush();
    const path = SECTIONS.find((s) => s.id === activeId)?.path;
    t.current = path || null;
    t.since = now;
    if (!path || t.viewed.has(path)) return undefined;
    const timer = setTimeout(() => {
      t.viewed.add(path);
      trackPageView(path);
    }, VIEW_DWELL_MS);
    return () => clearTimeout(timer);
  }, [activeId]);

  useEffect(() => {
    const onHide = () => {
      const t = tracking.current;
      const seconds = (Date.now() - t.since) / 1000;
      if (t.current && seconds > 2) trackPageDuration(t.current, seconds);
      t.since = Date.now();
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  if (loading) {
    return (
      <LoadingScreen
        bootData={{
          name: info?.name || "Cherinet Habtamu",
          title: info?.title || "Full Stack Developer",
          projectsCount: projects?.length ?? 0,
          skillsCount: skills?.length ?? 0,
          availability: "Available for work",
        }}
      />
    );
  }

  // If Firebase failed but we have cached data, show a warning banner instead of error page
  const hasCachedData = info?.name || projects?.length > 0 || skills?.length > 0;

  if (error && !hasCachedData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-canvas px-6 gap-4">
        <p className="text-red-400 text-center max-w-md">{error}</p>
        <button type="button" onClick={() => reload()} className="neo-btn px-4 py-2 text-sm">
          Retry
        </button>
      </div>
    );
  }

  if (!isKnownRoute) {
    return <NotFoundPage />;
  }

  return (
    <div className="public-site relative min-h-screen bg-canvas">
      {/* One continuous grid behind the whole page */}
      <div className="pointer-events-none fixed inset-0 opacity-[0.025] bg-grid" aria-hidden="true" />

      {showWarning && (
        <div className="fixed top-0 left-0 right-0 z-[60] bg-amber-500/10 border-b border-amber-400/30 px-4 py-2 flex items-center justify-between gap-3 backdrop-blur">
          <p className="text-xs text-amber-500">
            Using cached data — Firebase unavailable. Data will refresh when connection is restored.
          </p>
          <button onClick={() => setShowWarning(false)} className="text-amber-500 hover:text-amber-300 text-xs shrink-0">
            Dismiss
          </button>
        </div>
      )}

      <Navbar sections={sections} activeId={activeId} onHome={!fullPage} />
      <FloatingContactButton info={info} />

      <main className="relative">
        {fullPage ? (
          fullPage.element
        ) : (
          <>
            <HeroSection info={info} />
            {sections
              .filter((s) => s.id !== "home")
              .map((s, idx) => (
                <React.Fragment key={s.id}>
                  {React.cloneElement(SECTION_CONTENT[s.id], { id: s.id, index: idx + 2, label: s.label })}
                </React.Fragment>
              ))}
          </>
        )}
      </main>

      <SiteFooter info={info} sections={sections} onHome={!fullPage} />
    </div>
  );
}

export { PublicLayout };
export default PublicLayout;
