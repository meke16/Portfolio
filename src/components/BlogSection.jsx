import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import Section from "./Section";
import RichText from "./RichText";
import { ViewAllLink } from "./ListingControls";
import { excerpt } from "../lib/content";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";

function formatDate(value, long = false) {
  const d = value ? new Date(value) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en", long ? { day: "numeric", month: "long", year: "numeric" } : { month: "short", year: "numeric" });
}

/** An http(s) link's host for the button label ("laravel.com"), or null for anything else. */
function linkHost(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

/** Full-screen reader for every post. A post's external link is a button at the bottom. */
function PostReader({ post, author, onClose }) {
  const closeRef = useRef(null);

  // Once per opening: focus the close button, lock page scroll, restore both on close.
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
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const meta = [post.category, formatDate(post.publishedAt, true), post.readTime].filter(Boolean);
  const host = post.externalUrl ? linkHost(post.externalUrl) : null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-reader-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[100] flex flex-col bg-canvas text-fg"
    >
      <div className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line px-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" />
          All posts
        </button>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close post"
          className="neo-outline flex h-9 w-9 items-center justify-center text-fg-muted transition-colors hover:text-fg"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 sm:py-16">
          {meta.length > 0 && (
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-accent">{meta.join(" · ")}</p>
          )}
          <h2 id="post-reader-title" className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
            {post.title}
          </h2>
          {post.excerpt && <p className="mt-5 text-lg leading-relaxed text-fg-soft">{post.excerpt}</p>}
          {post.coverImage && (
            <img src={post.coverImage} alt="" className="mt-8 w-full border border-line object-cover" />
          )}
          {post.content && (
            <div className="mt-10 border-t border-line pt-10">
              <RichText text={post.content} className="text-base [&_p]:leading-[1.8]" />
            </div>
          )}
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">Written by {author}</p>
            {host && (
              <a
                href={post.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="neo-btn inline-flex items-center gap-2 px-4 py-2.5 text-xs"
              >
                Visit {host}
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </article>
      </div>
    </motion.div>,
    document.body
  );
}

/** Newest first; undated posts last. */
export function useSortedPosts(blogs) {
  return useMemo(
    () =>
      [...(blogs || [])].sort(
        (a, b) => (new Date(b.publishedAt).getTime() || 0) - (new Date(a.publishedAt).getTime() || 0)
      ),
    [blogs]
  );
}

/** One post in a list. Every post opens in the on-site reader; external links live at the bottom of the post. */
export function PostRow({ post, onOpen, wide = false }) {
  const meta = [formatDate(post.publishedAt), post.readTime].filter(Boolean);
  return (
    <li className="border-b-2 border-line">
      <button
        type="button"
        onClick={() => onOpen(post.id)}
        className="group grid w-full grid-cols-1 gap-4 py-8 text-left sm:grid-cols-12 sm:items-center sm:gap-8"
      >
        <div className="space-y-1 font-mono text-[0.6875rem] uppercase tracking-[0.18em] sm:col-span-3">
          {post.category && <p className="text-accent">{post.category}</p>}
          {meta.length > 0 && <p className="text-fg-subtle">{meta.join(" · ")}</p>}
        </div>
        <div className={wide ? "sm:col-span-7" : "sm:col-span-6"}>
          <h3 className="font-display text-2xl font-bold leading-tight text-fg transition-colors group-hover:text-accent">
            {post.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed text-fg-muted">
            {post.excerpt || excerpt(post.content)}
          </p>
        </div>
        <div className={`flex items-center justify-between gap-4 sm:justify-end ${wide ? "sm:col-span-2" : "sm:col-span-3"}`}>
          {post.coverImage && (
            <img
              src={post.coverImage}
              alt=""
              loading="lazy"
              className="aspect-[4/3] w-28 border border-line object-cover sm:hidden lg:block"
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          )}
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent">
            Read
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </button>
    </li>
  );
}

/* ── Home-page section: featured posts first, topped up with the newest ── */

function BlogSection({ blogs, id = "blog", index, label = "Blog", limit = 3 }) {
  const { info } = useFirestorePortfolio();
  const [openId, setOpenId] = useState(null);
  const posts = useSortedPosts(blogs);

  const shown = useMemo(
    () => [...posts.filter((p) => p.featured), ...posts.filter((p) => !p.featured)].slice(0, limit),
    [posts, limit]
  );
  const openPost = posts.find((p) => p.id === openId);

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title="Writing"
      intro="Notes, experiments, and explanations — how I think about building and improving software."
      aside={
        posts.length > 0 && (
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">
            {shown.length < posts.length ? `${shown.length} picks of ${posts.length} posts` : `${posts.length} posts`}
          </p>
        )
      }
    >
      {!posts.length ? (
        <p className="neo-outline p-8 text-center text-fg-subtle">No posts yet.</p>
      ) : (
        <>
          <ul className="border-t-2 border-line">
            {shown.map((post) => (
              <PostRow key={post.id} post={post} onOpen={setOpenId} wide />
            ))}
          </ul>
          <ViewAllLink to="/blog" total={`${posts.length} posts`}>
            Browse all posts
          </ViewAllLink>
        </>
      )}

      {openPost && <PostReader post={openPost} author={info?.name || "Cherinet Habtamu"} onClose={() => setOpenId(null)} />}
    </Section>
  );
}

export { BlogSection, PostReader, formatDate };
export default BlogSection;
