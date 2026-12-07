import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Section from "../components/Section";
import { ProjectCard, ProjectDialog, useProjectItems } from "../components/ProjectsSection";
import {
  BackHomeLink,
  FilterGroup,
  ListingLayout,
  NoResults,
  ResultSummary,
  SearchField,
  countValues,
  matchesQuery,
} from "../components/ListingControls";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";

// "Links" filter: projects you can open live, or whose source is public.
const LINK_FILTERS = {
  "Live site": (p) => Boolean(p.url),
  "Source code": (p) => Boolean(p.github_url),
};

/** Every project, ranked, with search and filters on the right. Filters live in the URL (?q=&tech=&has=). */
export default function AllProjectsPage() {
  const { projects } = useFirestorePortfolio();
  const items = useProjectItems(projects);
  const [params, setParams] = useSearchParams();
  const [openId, setOpenId] = useState(null);

  const q = params.get("q") || "";
  const tech = params.get("tech") || "";
  const has = params.get("has") || "";
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const reset = () => setParams({}, { replace: true });

  const techOptions = useMemo(() => countValues(items, (p) => p.tech), [items]);
  const hasOptions = Object.entries(LINK_FILTERS)
    .map(([label, test]) => [label, items.filter(test).length])
    .filter(([, count]) => count > 0);

  const filtered = items.filter(
    (p) =>
      (!tech || p.tech.includes(tech)) &&
      (!LINK_FILTERS[has] || LINK_FILTERS[has](p)) &&
      matchesQuery(q, p.title, p.description, p.technologies, p.year)
  );
  const active = Boolean(q || tech || has);
  const openProject = items.find((p) => p.id === openId);

  return (
    <Section
      id="projects"
      label="Projects"
      title="All projects"
      intro="Everything I've built, ranked by how well it shows my work. Search or filter by technology."
      aside={<BackHomeLink hash="#projects" />}
      className="pt-28 lg:pt-36"
    >
      <ListingLayout
        search={<SearchField value={q} onChange={(v) => setParam("q", v)} label="Search projects" placeholder="Name, feature or technology…" />}
        filters={
          <>
            <FilterGroup title="Technology" options={techOptions} value={tech} onChange={(v) => setParam("tech", v)} />
            <FilterGroup title="Links" allLabel="Any" options={hasOptions} value={has} onChange={(v) => setParam("has", v)} />
          </>
        }
        activeFilters={[tech, has].filter(Boolean).length}
      >
        <ResultSummary shown={filtered.length} total={items.length} noun="projects" active={active} onReset={reset} />
        <div className="mt-6">
          {filtered.length ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filtered.map((project) => (
                <ProjectCard key={project.id} project={project} onOpen={setOpenId} />
              ))}
            </div>
          ) : (
            <NoResults onReset={reset}>No projects match these filters.</NoResults>
          )}
        </div>
      </ListingLayout>

      {openProject && <ProjectDialog project={openProject} total={items.length} onClose={() => setOpenId(null)} />}
    </Section>
  );
}

export { AllProjectsPage };
