import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Quote } from "lucide-react";
import Section from "./Section";

const LONG_QUOTE = 320; // characters before a quote is collapsed

function initials(name) {
  return String(name || "?")
    .split(/\s+/)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Avatar({ person }) {
  const [failed, setFailed] = useState(false);
  if (person.avatar && !failed) {
    return (
      <img
        src={person.avatar}
        alt=""
        loading="lazy"
        className="h-10 w-10 shrink-0 rounded-full border border-line object-cover"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10 font-mono text-xs font-bold text-accent">
      {initials(person.name)}
    </span>
  );
}

function TestimonialCard({ testimonial }) {
  const [expanded, setExpanded] = useState(false);
  const quote = String(testimonial.quote || "");
  const isLong = quote.length > LONG_QUOTE;

  return (
    <figure className="neo-card mb-6 break-inside-avoid p-6">
      <Quote className="h-6 w-6 text-accent" aria-hidden="true" />
      <blockquote className={`mt-4 whitespace-pre-line text-[0.9375rem] leading-relaxed text-fg-soft ${isLong && !expanded ? "line-clamp-6" : ""}`}>
        {quote}
      </blockquote>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-2 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-accent hover:underline"
        >
          {expanded ? "Show less" : "Read more"}
        </button>
      )}
      <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-4">
        <Avatar person={testimonial} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-fg">{testimonial.name}</p>
          {testimonial.role && <p className="truncate font-mono text-[0.6875rem] text-fg-subtle">{testimonial.role}</p>}
        </div>
      </figcaption>
    </figure>
  );
}

function TestimonialsSlider({ testimonials, id = "testimonials", index, label = "Testimonials" }) {
  if (!testimonials?.length) return null;

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title="Kind words"
      intro="Notes from people I've built things with."
      aside={
        <Link
          to="/testimonials/write"
          className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-accent hover:underline"
        >
          Worked with me? Leave a note
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
        {testimonials.map((t, i) => (
          <TestimonialCard key={t.id || `${t.name}-${i}`} testimonial={t} />
        ))}
      </div>
    </Section>
  );
}

export { TestimonialsSlider };
export default TestimonialsSlider;
