import React from "react";
import { MapPin } from "lucide-react";
import { useFirestorePortfolio } from "../context/FirestorePortfolioContext";
import Section from "../components/Section";
import RichText from "../components/RichText";

function WorkExperiencePage({ id = "experience", index, label = "Experience" }) {
  const { workExperience } = useFirestorePortfolio();
  const experiences = workExperience?.experiences || [];

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title={workExperience?.headline || "Work & experience"}
      intro={workExperience?.intro}
    >
      {experiences.length === 0 ? (
        <p className="neo-outline p-8 text-center text-fg-subtle">No experience entries yet.</p>
      ) : (
        <ol className="border-t-2 border-line">
          {experiences.map((exp, i) => (
            <li key={exp.id || i} className="grid grid-cols-1 gap-5 border-b-2 border-line py-10 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-2 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle lg:col-span-3">
                {exp.period && <p className="text-xs text-accent">{exp.period}</p>}
                {exp.type && <p>{exp.type}</p>}
                {exp.location && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {exp.location}
                  </p>
                )}
              </div>

              <div className="lg:col-span-9">
                <h3 className="font-display text-2xl font-bold leading-tight text-fg sm:text-3xl">{exp.role || "Role"}</h3>
                {exp.company && <p className="mt-1 text-lg font-medium text-accent">{exp.company}</p>}
                {exp.summary && <RichText text={exp.summary} className="mt-4 max-w-2xl text-[0.9375rem]" />}
                {exp.highlights?.length > 0 && (
                  <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                    {exp.highlights.map((h, j) => (
                      <li key={j} className="relative pl-5 text-[0.9375rem] leading-snug text-fg-soft">
                        <span className="absolute left-0 top-[0.45em] h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                        {h.replace(/[,;]+$/, "")}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}

export { WorkExperiencePage };
export default WorkExperiencePage;
