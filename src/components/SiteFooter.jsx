import React from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import EdgeWordmark from "./EdgeWordmark";
import { CONTAINER } from "./Section";
import { socialHref } from "./HeroSection";
import { SectionLink } from "./Navbar";

const SOCIAL_LABELS = {
  github: "GitHub",
  linkedin: "LinkedIn",
  twitter: "X / Twitter",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
};

export default function SiteFooter({ info, sections = [], onHome = true }) {
  const name = String(info?.name || "Cherinet Habtamu").trim();
  const firstName = name.split(/\s+/)[0];
  const email = Array.isArray(info?.email) ? info.email[0] : info?.email;
  const socials = info?.socials && typeof info.socials === "object" ? Object.entries(info.socials).filter(([, v]) => v) : [];
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className={`${CONTAINER} grid grid-cols-1 gap-x-8 gap-y-12 py-16 sm:py-20 lg:grid-cols-12`}>
        <div className="lg:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Have something in mind?</p>
          {email ? (
            <a
              href={`mailto:${email}`}
              className="group mt-4 inline-flex max-w-full items-start gap-2 [overflow-wrap:anywhere] font-display text-[clamp(1.35rem,2.6vw,2rem)] font-bold leading-tight text-fg transition-colors hover:text-accent"
            >
              {email}
              <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          ) : (
            <SectionLink id="contact" onHome={onHome} className="mt-4 inline-block font-display text-4xl font-bold text-fg hover:text-accent">
              Let&apos;s talk
            </SectionLink>
          )}
        </div>

        <nav aria-label="Footer" className="lg:col-span-2">
          <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">Sections</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm lg:grid-cols-1">
            {sections.map((s) => (
              <li key={s.id}>
                <SectionLink id={s.id} onHome={onHome} className="text-fg-muted transition-colors hover:text-accent">
                  {s.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        {socials.length > 0 && (
          <div className="lg:col-span-3">
            <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">Elsewhere</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm lg:grid-cols-1">
              {socials.map(([platform, value]) => (
                <li key={platform}>
                  <a
                    href={socialHref(platform, value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-fg-muted transition-colors hover:text-accent"
                  >
                    {SOCIAL_LABELS[platform] || platform}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-4 border-t border-line py-5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-subtle`}>
        <span>© {year} {name}</span>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="inline-flex items-center gap-2 uppercase transition-colors hover:text-accent"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Name flush to the left, right and bottom edges of the viewport */}
      <EdgeWordmark text={firstName} className="select-none text-fg/[0.08]" />
    </footer>
  );
}
