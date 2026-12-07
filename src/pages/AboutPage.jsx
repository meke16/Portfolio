import React from "react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import Section from "../components/Section";
import RichText from "../components/RichText";

/** "Started with curiosity — Early stage" → { title, stage } */
function splitStage(title) {
  const m = String(title || "").match(/^(.*?)\s+[—–-]\s+(.+)$/);
  return m ? { title: m[1], stage: m[2] } : { title, stage: "" };
}

function NumberedList({ heading, items }) {
  if (!items?.length) return null;
  return (
    <div className="neo-card p-6">
      <h3 className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">{heading}</h3>
      <ol className="mt-5 space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-4 text-[0.9375rem] leading-snug text-fg-soft">
            <span className="w-6 shrink-0 font-mono text-xs leading-6 text-accent">{String(i + 1).padStart(2, "0")}</span>
            <span className="leading-6">{item}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function AboutPage({ id = "about", index, label = "About" }) {
  const { info, about } = useFirestorePortfolio();
  const location = Array.isArray(info?.locations) ? info.locations[0] : info?.locations;
  const email = Array.isArray(info?.email) ? info.email[0] : info?.email;
  const journey = Array.isArray(about?.journey) ? about.journey : [];

  const facts = [
    { term: "Role", value: info?.title },
    { term: "Based in", value: location },
    { term: "Email", value: email, href: email ? `mailto:${email}` : null },
  ].filter((f) => f.value);

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title={about?.headline || "About me"}
      intro={about?.overview || "I build modern web experiences with a strong focus on user experience, performance, and maintainable architecture."}
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Journey */}
        <div className="lg:col-span-7">
          {journey.length > 0 && (
            <>
              <h3 className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">How I got here</h3>
              <ol className="mt-8 border-l-2 border-line">
                {journey.map((step, i) => {
                  const { title, stage } = splitStage(step.title);
                  return (
                    <li key={`${step.title}-${i}`} className="relative pb-12 pl-8 last:pb-0">
                      <span className="absolute -left-[7px] top-1 h-3 w-3 bg-accent" aria-hidden="true" />
                      <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-accent">
                        {[step.period, stage].filter(Boolean).join(" · ") || `Chapter ${String(i + 1).padStart(2, "0")}`}
                      </p>
                      <h4 className="mt-2 font-display text-2xl font-bold leading-tight text-fg">{title}</h4>
                      <RichText text={step.description} className="mt-3 max-w-2xl text-[0.9375rem]" />
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>

        {/* Facts, focus, principles */}
        <aside className="space-y-6 lg:col-span-5">
          {facts.length > 0 && (
            <dl className="neo-outline divide-y divide-line">
              {facts.map((f) => (
                <div key={f.term} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-4">
                  <dt className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">{f.term}</dt>
                  <dd className="min-w-0 break-words text-right text-sm font-medium text-fg">
                    {f.href ? (
                      <a href={f.href} className="break-all transition-colors hover:text-accent">{f.value}</a>
                    ) : (
                      f.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <NumberedList heading="What I focus on" items={about?.focusAreas} />
          <NumberedList heading="How I work" items={about?.principles} />
        </aside>
      </div>
    </Section>
  );
}

export { AboutPage };
export default AboutPage;
