import React from "react";
import { parseRichText } from "../lib/content";

// `code`, **bold** and bare http(s) links (trailing punctuation excluded).
const INLINE_RE = /(`[^`]+`|\*\*[^*]+\*\*|https?:\/\/[^\s<>]*[^\s<>.,;:!?'")\]])/g;

function Inline({ text }) {
  return String(text)
    .split(INLINE_RE)
    .map((part, i) => {
      if (!part) return null;
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return (
          <code key={i} className="rounded-control bg-fg/[0.06] px-1.5 py-0.5 font-mono text-[0.85em] text-fg-soft">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
        return <strong key={i} className="font-semibold text-fg">{part.slice(2, -2)}</strong>;
      }
      if (/^https?:\/\//.test(part)) {
        return (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent">
            {part.replace(/^https?:\/\//, "")}
          </a>
        );
      }
      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
}

/**
 * Renders free-form text typed in the admin panel: paragraphs (hard wraps
 * joined), "## headings", "-"/"•" bullet lists (one nested level), inline
 * `code`, **bold** and links. No HTML is injected.
 */
export default function RichText({ text, className = "" }) {
  const blocks = parseRichText(text);
  if (!blocks.length) return null;
  return (
    <div className={`space-y-4 text-sm leading-relaxed text-fg-muted ${className}`}>
      {blocks.map((block, i) => {
        if (block.type === "heading") {
          return (
            <h4 key={i} className="pt-2 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-fg-subtle">
              <Inline text={block.text} />
            </h4>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={i} className="space-y-2">
              {block.items.map((item, j) => (
                <li key={j} className="relative pl-5">
                  <span className="absolute left-0 top-[0.6em] h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                  <Inline text={item.text} />
                  {item.children.length > 0 && (
                    <ul className="mt-2 space-y-1.5">
                      {item.children.map((child, k) => (
                        <li key={k} className="relative pl-4 text-fg-subtle">
                          <span className="absolute left-0 top-[0.65em] h-px w-2 bg-fg-subtle" aria-hidden="true" />
                          <Inline text={child} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <React.Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={line} />
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
