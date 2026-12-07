import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Github, X } from "lucide-react";
import Section from "./Section";
import RichText from "./RichText";
import { excerpt, parseTech } from "../lib/content";

const TOP_FILTERS = 7;
const pad = (n) => String(n).padStart(2, "0");

function toImages(image) {
  if (Array.isArray(image)) return image.filter(Boolean);
  return image ? [image] : [];
}

/* ── Card pieces ─────────────────────────────────────────── */

function Thumb({ project, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (project.images[0] && !failed) {
    return (
      <div className={`relative overflow-hidden bg-surface-2 ${className}`}>
        <img
          src={project.images[0]}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  // No screenshots (or the image failed to load): typographic placeholder
  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-surface-2 ${className}`}>
      <div className="absolute inset-0 opacity-[0.07] bg-grid [--grid-size:24px]" aria-hidden="true" />
      <span className="text-outline relative font-display text-7xl font-bold opacity-40" aria-hidden="true">
        {pad(project.number)}
      </span>
    </div>
  );
}

function Tags({ tech, max }) {
  const shown = tech.slice(0, max);
  return (
    <ul className="flex flex-wrap gap-1.5">
      {shown.map((t) => (
        <li key={t} className="border border-line px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-fg-muted">
          {t}
        </li>
      ))}
      {tech.length > max && (
        <li className="px-1 py-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-fg-subtle">+{tech.length - max}</li>
      )}
    </ul>
  );
}

function ExternalLinks({ project }) {
  return (
    <div className="relative z-10 flex items-center gap-1">
      {project.github_url && (
        <a
          href={project.github_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} source code`}
          title="Source code"
          className="p-2 text-fg-subtle transition-colors hover:text-fg"
        >
          <Github className="h-4 w-4" />
        </a>
      )}
      {project.url && (
        <a
          href={project.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} live site`}
          title="Live site"
          className="p-2 text-fg-subtle transition-colors hover:text-accent"
        >
          <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}

function ProjectCard({ project, onOpen, spotlight = false }) {
  return (
    <article
      className={`neo-card group relative flex h-full flex-col overflow-hidden transition-transform duration-300 hover:-translate-y-1 ${
        spotlight ? "lg:grid lg:grid-cols-5" : ""
      }`}
    >
      <Thumb
        project={project}
        className={`aspect-[16/10] border-b border-line ${spotlight ? "lg:col-span-3 lg:aspect-auto lg:min-h-[22rem] lg:border-b-0 lg:border-r" : ""}`}
      />
      <div className={`flex flex-1 flex-col p-5 sm:p-6 ${spotlight ? "lg:col-span-2 lg:p-8" : ""}`}>
        <p className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em]">
          <span className="text-accent">{pad(project.number)}</span>
          {spotlight && <span className="text-fg-subtle">· Spotlight</span>}
          {project.year && <span className="ml-auto truncate text-fg-subtle">{project.year}</span>}
        </p>
        <h3 className={`mt-3 font-display font-bold leading-tight text-fg ${spotlight ? "text-2xl sm:text-3xl" : "text-xl"}`}>
          {/* Stretched button: the whole card opens the details */}
          <button
            type="button"
            onClick={() => onOpen(project.id)}
            className="text-left transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accent focus-visible:outline-none after:focus-visible:outline after:focus-visible:outline-2 after:focus-visible:outline-offset-2 after:focus-visible:outline-accent"
          >
            {project.title}
          </button>
        </h3>
        {project.summary && (
          <p className={`mt-3 text-sm leading-relaxed text-fg-muted ${spotlight ? "line-clamp-5" : "line-clamp-3"}`}>
            {project.summary}
          </p>
        )}
        {project.tech.length > 0 && (
          <div className="mt-5">
            <Tags tech={project.tech} max={spotlight ? 6 : 3} />
          </div>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent">
            View details
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <ExternalLinks project={project} />
        </div>
      </div>
    </article>
  );
}

/* ── Detail view ─────────────────────────────────────────── */

function ProjectDialog({ project, total, onClose }) {
  const [current, setCurrent] = useState(0);
  const closeRef = useRef(null);
  const images = project.images;
  const hasImages = images.length > 0;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (images.length < 2) return;
      if (e.key === "ArrowLeft") setCurrent((i) => (i - 1 + images.length) % images.length);
      if (e.key === "ArrowRight") setCurrent((i) => (i + 1) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, onClose]);

  const step = (d) => setCurrent((i) => (i + d + images.length) % images.length);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-dialog-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[100] flex flex-col bg-canvas text-fg"
    >
      {/* Top bar */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" />
          All projects
        </button>
        <span className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">
          Project {pad(project.number)} / {pad(total)}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="neo-outline flex h-9 w-9 items-center justify-center text-fg-muted transition-colors hover:text-fg"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className={`min-h-0 flex-1 overflow-y-auto ${hasImages ? "lg:grid lg:grid-cols-[minmax(0,1fr)_26rem] lg:overflow-hidden" : ""}`}>
        {hasImages && (
          <div className="flex flex-col border-b border-line bg-surface-2 p-4 sm:p-8 lg:overflow-y-auto lg:border-b-0 lg:border-r">
            <div className="relative flex min-h-[40vh] flex-1 items-center justify-center">
              <motion.img
                key={current}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                src={images[current]}
                alt={`${project.title} — screenshot ${current + 1} of ${images.length}`}
                className="max-h-[60vh] w-auto max-w-full border border-line object-contain shadow-premium-lg lg:max-h-[calc(100vh-15rem)]"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous screenshot"
                    className="absolute left-0 rounded-control border border-white/10 bg-scrim/60 p-2.5 text-white transition-colors hover:bg-accent sm:left-2"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next screenshot"
                    className="absolute right-0 rounded-control border border-white/10 bg-scrim/60 p-2.5 text-white transition-colors hover:bg-accent sm:right-2"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-5 flex items-center gap-3">
                <span className="shrink-0 font-mono text-[0.6875rem] text-fg-subtle">
                  {pad(current + 1)} / {pad(images.length)}
                </span>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {images.map((src, i) => (
                    <button
                      key={src + i}
                      type="button"
                      onClick={() => setCurrent(i)}
                      aria-label={`Show screenshot ${i + 1}`}
                      aria-current={i === current ? "true" : undefined}
                      className={`aspect-video w-20 shrink-0 overflow-hidden border-2 transition-opacity ${
                        i === current ? "border-accent" : "border-line opacity-60 hover:opacity-100"
                      }`}
                    >
                      <img src={src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className={`p-6 sm:p-8 lg:overflow-y-auto ${hasImages ? "" : "mx-auto w-full max-w-3xl"}`}>
          {project.year && (
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-accent">{project.year}</p>
          )}
          <h2 id="project-dialog-title" className="mt-2 font-display text-2xl font-bold leading-tight sm:text-3xl">
            {project.title}
          </h2>

          {(project.url || project.github_url) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.url && (
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="neo-btn inline-flex items-center gap-2 px-4 py-2.5 text-xs">
                  Live site
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neo-outline inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-fg transition-colors hover:bg-fg/5"
                >
                  <Github className="h-4 w-4" />
                  Source code
                </a>
              )}
            </div>
          )}

          {project.tech.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">Built with</h3>
              <Tags tech={project.tech} max={project.tech.length} />
            </div>
          )}

          {project.description && (
            <div className="mt-8 border-t border-line pt-8">
              <RichText text={project.description} className="text-[0.9375rem]" />
            </div>
          )}
        </div>
      </div>
    </motion.div>,
    document.body
  );
}

/* ── Section ─────────────────────────────────────────────── */

function ProjectsSection({ projects, id = "projects", index, label = "Projects" }) {
  const [filter, setFilter] = useState("All");
  const [showAllFilters, setShowAllFilters] = useState(false);
  const [openId, setOpenId] = useState(null);

  const items = useMemo(
    () =>
      [...(projects || [])]
        .sort((a, b) => (a.order || 0) - (b.order || 0))
        .map((p, i) => ({
          ...p,
          number: i + 1,
          tech: parseTech(p.technologies),
          images: toImages(p.image),
          summary: excerpt(p.description),
        })),
    [projects]
  );

  // Technologies by how many projects use them.
  const techCounts = useMemo(() => {
    const counts = new Map();
    items.forEach((p) => p.tech.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [items]);

  const visibleFilters = showAllFilters
    ? techCounts
    : techCounts.filter(([t], i) => i < TOP_FILTERS || t === filter);
  const hiddenCount = techCounts.length - visibleFilters.length;

  const filtered = filter === "All" ? items : items.filter((p) => p.tech.includes(filter));
  const spotlight = filter === "All" && items.length >= 4 ? items.find((p) => p.images.length > 0) : null;
  const gridItems = spotlight ? filtered.filter((p) => p !== spotlight) : filtered;
  const openProject = items.find((p) => p.id === openId);

  const chip = (active) =>
    `${active ? "neo-btn" : "neo-outline text-fg-muted hover:text-fg"} inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[0.6875rem] transition-colors`;

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title="Selected work"
      intro="A focused look at the work that best shows how I think, build, and polish product experiences."
      aside={
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">{items.length} projects</p>
      }
    >
      {!items.length ? (
        <p className="neo-outline p-8 text-center text-fg-subtle">No projects yet.</p>
      ) : (
        <>
          {techCounts.length > 1 && (
            <div className="mb-10 flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter projects by technology">
              {[["All", items.length], ...visibleFilters].map(([tech, count]) => (
                <button
                  key={tech}
                  type="button"
                  aria-pressed={filter === tech}
                  onClick={() => setFilter(tech)}
                  className={chip(filter === tech)}
                >
                  {tech}
                  <span className={filter === tech ? "opacity-80" : "text-fg-faint"}>{count}</span>
                </button>
              ))}
              {(hiddenCount > 0 || showAllFilters) && (
                <button
                  type="button"
                  onClick={() => setShowAllFilters((v) => !v)}
                  className="px-2 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-subtle underline decoration-line underline-offset-4 transition-colors hover:text-accent"
                >
                  {showAllFilters ? "Show fewer" : `+${hiddenCount} more`}
                </button>
              )}
            </div>
          )}

          <motion.div layout className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {spotlight && (
              <motion.div layout className="md:col-span-2 lg:col-span-3">
                <ProjectCard project={spotlight} onOpen={setOpenId} spotlight />
              </motion.div>
            )}
            <AnimatePresence mode="popLayout">
              {gridItems.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                >
                  <ProjectCard project={project} onOpen={setOpenId} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-mono text-sm text-fg-subtle">No projects use {filter} yet.</p>
              <button type="button" onClick={() => setFilter("All")} className="mt-3 font-mono text-sm text-accent hover:underline">
                Show all projects
              </button>
            </div>
          )}
        </>
      )}

      {openProject && <ProjectDialog project={openProject} total={items.length} onClose={() => setOpenId(null)} />}
    </Section>
  );
}

export { ProjectsSection };
export default ProjectsSection;
