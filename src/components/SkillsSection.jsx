import React from "react";
import Section from "./Section";

const HARD_ORDER = ["Frontend", "Backend", "Framework", "Database", "Tools", "Other"];

function level(p) {
  if (p >= 90) return "Expert";
  if (p >= 75) return "Advanced";
  if (p >= 55) return "Intermediate";
  return "Beginner";
}

/** Five blocks; filled count = proficiency in steps of 20%. */
function Meter({ value }) {
  const filled = Math.max(1, Math.min(5, Math.round((Number(value) || 0) / 20)));
  return (
    <span className="flex shrink-0 gap-[3px]" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className={`h-3 w-1.5 ${i < filled ? "bg-accent" : "bg-fg/15"}`} />
      ))}
    </span>
  );
}

function SkillsSection({ skills, id = "skills", index, label = "Skills" }) {
  const hard = (skills || []).filter((s) => s.skillType !== "soft");
  const soft = (skills || []).filter((s) => s.skillType === "soft");

  const byCategory = hard.reduce((acc, s) => {
    const cat = s.category || "Other";
    (acc[cat] ||= []).push(s);
    return acc;
  }, {});
  const categories = [
    ...HARD_ORDER.filter((c) => byCategory[c]),
    ...Object.keys(byCategory).filter((c) => !HARD_ORDER.includes(c)),
  ];

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title="Skills & tools"
      intro="The technologies I build with day to day, and the strengths I bring to a team."
      aside={
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">
          {hard.length} tools · {soft.length} strengths
        </p>
      }
    >
      {!skills?.length ? (
        <p className="neo-outline p-8 text-center text-fg-subtle">No skills added yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div key={cat} className="neo-card p-5">
                <div className="flex items-baseline justify-between gap-3 border-b border-line pb-3">
                  <h3 className="font-display text-lg font-bold text-fg">{cat}</h3>
                  <span className="font-mono text-[0.6875rem] text-fg-subtle">{String(byCategory[cat].length).padStart(2, "0")}</span>
                </div>
                <ul className="mt-4 space-y-3">
                  {[...byCategory[cat]]
                    .sort((a, b) => (b.proficiency || 0) - (a.proficiency || 0))
                    .map((s) => (
                      <li key={s.id || s.name} className="flex items-center gap-3" title={`${level(s.proficiency)} · ${s.proficiency}%`}>
                        {s.logo ? (
                          <img
                            src={s.logo}
                            alt=""
                            loading="lazy"
                            className="h-5 w-5 shrink-0 object-contain"
                            onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
                          />
                        ) : (
                          <span className="h-5 w-5 shrink-0" aria-hidden="true" />
                        )}
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg-soft">{s.name}</span>
                        <span className="sr-only">{`${level(s.proficiency)}, ${s.proficiency}%`}</span>
                        <Meter value={s.proficiency} />
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          {soft.length > 0 && (
            <div className="mt-12">
              <h3 className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-fg-subtle">Beyond the code</h3>
              <ul className="mt-5 flex flex-wrap gap-3">
                {soft.map((s) => (
                  <li key={s.id || s.name} className="neo-outline px-3.5 py-2 text-sm font-medium text-fg-soft">
                    {s.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </Section>
  );
}

export { SkillsSection };
export default SkillsSection;
