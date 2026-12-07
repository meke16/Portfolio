import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Section from "../components/Section";
import { PostReader, PostRow, useSortedPosts } from "../components/BlogSection";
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

const yearOf = (post) => {
  const d = post.publishedAt ? new Date(post.publishedAt) : null;
  return d && !Number.isNaN(d.getTime()) ? String(d.getFullYear()) : "";
};

/** Every post, newest first, with search and filters on the right. Filters live in the URL (?q=&topic=&year=). */
export default function AllPostsPage() {
  const { blogs, info } = useFirestorePortfolio();
  const posts = useSortedPosts(blogs);
  const [params, setParams] = useSearchParams();
  const [openId, setOpenId] = useState(null);

  const q = params.get("q") || "";
  const topic = params.get("topic") || "";
  const year = params.get("year") || "";
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const reset = () => setParams({}, { replace: true });

  const topicOptions = useMemo(() => countValues(posts, (p) => p.category), [posts]);
  const yearOptions = useMemo(
    () => countValues(posts, yearOf).sort((a, b) => b[0].localeCompare(a[0])),
    [posts]
  );

  const filtered = posts.filter(
    (p) =>
      (!topic || p.category === topic) &&
      (!year || yearOf(p) === year) &&
      matchesQuery(q, p.title, p.excerpt, p.content, p.category, (p.tags || []).join(" "))
  );
  const active = Boolean(q || topic || year);
  const openPost = posts.find((p) => p.id === openId);

  return (
    <Section
      id="blog"
      label="Blog"
      title="All posts"
      intro="Notes, case studies and explainers, newest first. Search the full text or filter by topic."
      aside={<BackHomeLink hash="#blog" />}
      className="pt-28 lg:pt-36"
    >
      <ListingLayout
        search={<SearchField value={q} onChange={(v) => setParam("q", v)} label="Search posts" placeholder="Title, topic or any word…" />}
        filters={
          <>
            <FilterGroup title="Topic" options={topicOptions} value={topic} onChange={(v) => setParam("topic", v)} />
            <FilterGroup title="Year" options={yearOptions} value={year} onChange={(v) => setParam("year", v)} />
          </>
        }
        activeFilters={[topic, year].filter(Boolean).length}
      >
        <ResultSummary shown={filtered.length} total={posts.length} noun="posts" active={active} onReset={reset} />
        <div className="mt-2">
          {filtered.length ? (
            <ul>
              {filtered.map((post) => (
                <PostRow key={post.id} post={post} onOpen={setOpenId} />
              ))}
            </ul>
          ) : (
            <div className="mt-4">
              <NoResults onReset={reset}>No posts match these filters.</NoResults>
            </div>
          )}
        </div>
      </ListingLayout>

      {openPost && <PostReader post={openPost} author={info?.name || "Cherinet Habtamu"} onClose={() => setOpenId(null)} />}
    </Section>
  );
}

export { AllPostsPage };
