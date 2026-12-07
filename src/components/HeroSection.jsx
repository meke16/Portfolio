import React from "react";
import { ArrowDown, ArrowRight, Download, MapPin } from "lucide-react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import { CONTAINER } from "./Section";

const PLACEHOLDER_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23111'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='48' fill='%23444'%3EPhoto%3C/text%3E%3C/svg%3E";

export function socialHref(platform, value) {
  const v = String(value ?? "").trim();
  if (!v) return "#";
  if (/^https?:\/\//i.test(v)) return v;
  const slug = v.replace(/^@/, "").replace(/^\//, "");
  switch (platform) {
    case "github": return `https://github.com/${slug}`;
    case "linkedin": return `https://linkedin.com/in/${slug}`;
    case "twitter": return `https://twitter.com/${slug}`;
    case "facebook": return `https://facebook.com/${slug}`;
    case "tiktok": return `https://tiktok.com/@${slug}`;
    case "telegram": return `https://t.me/${slug}`;
    case "instagram": return `https://instagram.com/${slug}`;
    case "whatsapp": {
      const digits = slug.replace(/\D+/g, "");
      return digits ? `https://wa.me/${digits}` : `https://wa.me/${slug}`;
    }
    default: return v;
  }
}

const SOCIAL_ICONS = {
  github: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>,
  linkedin: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>,
  twitter: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.016 10.016 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>,
  facebook: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
  instagram: <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" strokeWidth="2"/><circle cx="12" cy="12" r="4" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>,
  whatsapp: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.52 3.48A11.87 11.87 0 0 0 12.07 0C5.52 0 .2 5.3.2 11.84c0 2.09.55 4.12 1.6 5.92L0 24l6.42-1.68a11.82 11.82 0 0 0 5.65 1.43h.01c6.55 0 11.87-5.3 11.87-11.84 0-3.16-1.24-6.13-3.43-8.43zM12.08 21.74h-.01a9.84 9.84 0 0 1-5.02-1.37l-.36-.21-3.81 1 1.02-3.71-.23-.38a9.8 9.8 0 0 1-1.5-5.23c0-5.43 4.44-9.84 9.9-9.84 2.64 0 5.12 1.03 6.98 2.9a9.73 9.73 0 0 1 2.9 6.95c0 5.43-4.45 9.85-9.88 9.85zm5.4-7.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.08-.3-.15-1.27-.46-2.42-1.46a9.06 9.06 0 0 1-1.67-2.07c-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.53.15-.17.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.21-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.53.08-.8.38-.27.3-1.05 1.02-1.05 2.48 0 1.46 1.08 2.87 1.23 3.07.15.2 2.1 3.2 5.1 4.48.71.3 1.26.48 1.7.61.71.22 1.35.18 1.86.11.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.43-.08-.13-.28-.2-.58-.35z"/></svg>,
  tiktok: <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>,
};

// Short present-tense intro for the hero. The full bio lives on the About page.
function heroIntro(info) {
  if (info?.tagline) return info.tagline;
  const paragraphs = String(info?.bio || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    paragraphs[paragraphs.length - 1] ||
    "I design and build practical web products that feel polished, load fast, and stay easy to maintain."
  );
}

function firstLocation(info) {
  const loc = Array.isArray(info?.locations) ? info.locations[0] : info?.locations;
  return String(loc || "").trim();
}

// Static class names so Tailwind generates them (cells = stats + "Next").
const STAT_COLS = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5" };

// Staggered entrance; global reduced-motion CSS makes this instant.
const enter = (delayMs) => ({
  className: "opacity-0 animate-fade-in-up",
  style: { animationDelay: `${delayMs}ms` },
});

function HeroSection({ info: infoProp }) {
  const portfolio = useFirestorePortfolio();
  const info = infoProp || portfolio.info;

  const name = String(info?.name || "Cherinet Habtamu").trim();
  const [firstName, ...restOfName] = name.split(/\s+/);
  const lastName = restOfName.join(" ");
  const location = firstLocation(info);
  const heroBadge = String(info?.heroBadge ?? "Open to work").trim();

  const socials = (info?.socials && typeof info.socials === "object" && !Array.isArray(info.socials))
    ? info.socials : {};
  const activeSocials = Object.entries(socials).filter(([platform, v]) => v && SOCIAL_ICONS[platform]);

  const roles = portfolio.workExperience?.experiences?.length ?? 0;
  const techSkills = (portfolio.skills || []).filter((s) => s.skillType !== "soft").length;
  const stats = [
    { to: "#projects", value: portfolio.projects?.length ?? 0, label: ["Project", "Projects"] },
    { to: "#skills", value: techSkills, label: ["Tech skill", "Tech skills"] },
    { to: "#experience", value: roles, label: ["Role", "Roles"] },
    { to: "#testimonials", value: portfolio.testimonials?.length ?? 0, label: ["Testimonial", "Testimonials"] },
  ].filter((s) => s.value > 0);

  const intro = enter(0);
  const nameIn = enter(90);
  const copyIn = enter(180);
  const ctaIn = enter(270);
  const photoIn = enter(150);
  const statsIn = enter(360);

  return (
    <section id="home" className="relative min-h-[100svh] overflow-x-hidden">
            <div className="pointer-events-none absolute right-[8%] top-1/4 h-[420px] w-[420px] rounded-full bg-accent/8 blur-[120px]" />

      <div className={`${CONTAINER} relative z-10 flex min-h-[100svh] flex-col pb-10 pt-20 lg:pb-[clamp(1.25rem,3vh,2.5rem)] lg:pt-[clamp(4.5rem,11vh,6rem)]`}>
        <div className="grid flex-1 grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* ── Copy ─────────────────────────────────────────── */}
          <div className="lg:col-span-7">
            <p
              className={`${intro.className} flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-accent`}
              style={intro.style}
            >
              <span className="h-0.5 w-8 bg-accent" aria-hidden="true" />
              {info?.title || "Software Engineer & Manager"}
            </p>

            <h1
              className={`${nameIn.className} mt-5 font-display text-[clamp(3rem,min(9vw,13vh),6.25rem)] font-bold leading-[0.92] text-fg`}
              style={nameIn.style}
            >
              <span className="block">{firstName}</span>
              {lastName && <span className="text-outline block">{lastName}</span>}
            </h1>

            <p
              className={`${copyIn.className} mt-7 max-w-xl text-base leading-relaxed text-fg-muted sm:text-lg lg:mt-[clamp(1rem,3vh,1.75rem)]`}
              style={copyIn.style}
            >
              {heroIntro(info)}
            </p>

            <div className={`${ctaIn.className} mt-8 flex flex-wrap items-center gap-3 lg:mt-[clamp(1rem,3.5vh,2rem)]`} style={ctaIn.style}>
              <a
                href="#contact"
                className="neo-btn group inline-flex items-center gap-2 px-6 py-3 text-sm transition-transform duration-200 hover:-translate-y-0.5"
              >
                Get in touch
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </a>
              <a
                href="#projects"
                className="neo-outline inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-fg transition-colors duration-200 hover:border-fg/40 hover:bg-fg/[0.05]"
              >
                View projects
              </a>
              {info?.resume_url && (
                <a
                  href={info.resume_url}
                  download
                  className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-accent underline-offset-4 hover:underline"
                >
                  <Download className="h-4 w-4" />
                  Resume
                </a>
              )}
            </div>

            {activeSocials.length > 0 && (
              <div className={`${ctaIn.className} mt-8 flex items-center gap-3 lg:mt-[clamp(1rem,3.5vh,2rem)]`} style={ctaIn.style}>
                <span className="hidden whitespace-nowrap font-mono text-[0.625rem] uppercase tracking-[0.2em] text-fg-subtle sm:inline">Find me on</span>
                <span className="hidden h-px w-6 bg-line sm:block" aria-hidden="true" />
                <div className="flex flex-wrap gap-2">
                  {activeSocials.map(([platform, value]) => (
                    <a
                      key={platform}
                      href={socialHref(platform, value)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={platform}
                      title={platform}
                      className="neo-outline flex h-8 w-8 items-center justify-center text-fg-subtle transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                    >
                      {SOCIAL_ICONS[platform]}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── Portrait ─────────────────────────────────────── */}
          <div className={`${photoIn.className} lg:col-span-5`} style={photoIn.style}>
            <figure className="relative mx-auto w-full max-w-[19rem] sm:max-w-sm lg:ml-auto lg:mr-0 lg:max-w-[min(24rem,44vh)]">
              <div className="neo-card relative aspect-[4/5] overflow-hidden">
                <div className="hero-photo absolute inset-0" />
                <div className="absolute inset-0 opacity-[0.06] bg-grid [--grid-size:32px]" />
                <img
                  src={info?.profile_image || PLACEHOLDER_AVATAR}
                  alt={name}
                  fetchpriority="high"
                  className="absolute inset-x-0 bottom-0 h-[94%] w-full object-contain object-bottom"
                  onError={(e) => { e.currentTarget.src = PLACEHOLDER_AVATAR; }}
                />
                <div className="hero-photo-vignette pointer-events-none absolute inset-x-0 bottom-0 h-1/3" />
                {location && (
                  <figcaption className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-line bg-surface/85 px-4 py-2.5 font-mono text-[0.6875rem] uppercase tracking-[0.16em] text-fg-soft backdrop-blur-sm">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
                    <span className="truncate">{location}</span>
                  </figcaption>
                )}
              </div>

              {/* Availability sticker — text set in Admin → Profile */}
              {heroBadge && (
              <span className="absolute -left-3 -top-3 inline-flex -rotate-3 items-center gap-2 rounded-control border border-scrim bg-accent px-3 py-1.5 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-on-accent shadow-offset-btn">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-on-accent" aria-hidden="true" />
                {heroBadge}
              </span>
              )}
            </figure>
          </div>
        </div>

        {/* ── Stats strip ───────────────────────────────────── */}
        {stats.length > 0 && (
          <nav
            aria-label="Portfolio highlights"
            className={`${statsIn.className} mt-12 grid grid-cols-2 gap-[2px] border-2 border-line bg-line ${STAT_COLS[stats.length + 1]} lg:mt-[clamp(1.5rem,4vh,2.5rem)]`}
            style={statsIn.style}
          >
            {stats.map((stat) => (
              <a
                key={stat.to}
                href={stat.to}
                className="group bg-canvas px-4 py-4 transition-colors duration-200 hover:bg-surface"
              >
                <span className="block font-display text-3xl font-bold leading-none text-fg tabular-nums">
                  {String(stat.value).padStart(2, "0")}
                </span>
                <span className="mt-2 block font-mono text-[0.625rem] uppercase tracking-[0.2em] text-fg-subtle transition-colors group-hover:text-accent">
                  {stat.value === 1 ? stat.label[0] : stat.label[1]}
                </span>
              </a>
            ))}
            <a
              href="#about"
              className={`group flex items-center justify-between gap-3 bg-canvas px-4 py-4 transition-colors duration-200 hover:bg-surface ${(stats.length + 1) % 2 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-fg-subtle transition-colors group-hover:text-accent">
                Next
                <span className="mt-2 block font-display text-base font-bold normal-case tracking-normal text-fg">About me</span>
              </span>
              <ArrowDown className="h-5 w-5 text-accent transition-transform duration-200 group-hover:translate-y-0.5" />
            </a>
          </nav>
        )}
      </div>
    </section>
  );
}

export { HeroSection };
export default HeroSection;
