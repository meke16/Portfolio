import React, { useEffect, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { BriefcaseBusiness, Loader2, Plus, Trash2 } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import { defaultWorkExperience, normalizeWorkExperience } from "../../contentSchemas";

function toHighlightsText(arr) {
  return Array.isArray(arr) ? arr.join("\n") : "";
}

function fromHighlightsText(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function toFormState(content) {
  return {
    headline: content.headline || "",
    intro: content.intro || "",
    experiences: (content.experiences || []).map((exp) => ({
      id: exp.id || `exp-${Date.now()}`,
      role: exp.role || "",
      company: exp.company || "",
      period: exp.period || "",
      location: exp.location || "",
      type: exp.type || "",
      summary: exp.summary || "",
      highlightsText: toHighlightsText(exp.highlights),
    })),
  };
}

const emptyExperience = () => ({
  id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  role: "",
  company: "",
  period: "",
  location: "",
  type: "",
  summary: "",
  highlightsText: "",
});

export default function AdminWorkExperience() {
  const { db, workExperience, reload } = useFirestorePortfolio();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState(() => toFormState(workExperience));

  useEffect(() => {
    setForm(toFormState(workExperience));
  }, [workExperience]);

  const addExperience = () => {
    setForm((prev) => ({ ...prev, experiences: [...prev.experiences, emptyExperience()] }));
  };

  const updateExperience = (id, patch) => {
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const removeExperience = (id) => {
    setForm((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((item) => item.id !== id),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setMsg("");

    try {
      const payload = normalizeWorkExperience({
        headline: form.headline,
        intro: form.intro,
        experiences: form.experiences.map((exp) => ({
          id: exp.id,
          role: exp.role,
          company: exp.company,
          period: exp.period,
          location: exp.location,
          type: exp.type,
          summary: exp.summary,
          highlights: fromHighlightsText(exp.highlightsText),
        })),
      });
      await setDoc(doc(db, "content", "workExperience"), payload, { merge: true });
      await reload();
      setMsg("Work & experience content saved.");
    } catch (err) {
      setMsg(err?.message || "Failed to save work & experience content.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setForm(toFormState(defaultWorkExperience));
    setMsg("Loaded default content. Click Save to apply.");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-10">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-white">Professional Log</h1>
        <p className="text-gray-500 text-sm mt-1">
          Managing Firestore document: <code className="bg-white/5 text-white/50 px-2 py-0.5 border border-white/10">content/workExperience</code>
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <BriefcaseBusiness className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-white">Executive Summary</h2>
          </div>
          <div className="space-y-2 mt-6">
            <label className="text-xs font-medium text-gray-400">Primary Headline</label>
            <input
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
            />
          </div>
          <div className="space-y-2 mt-6">
            <label className="text-xs font-medium text-gray-400">Contextual Narrative</label>
            <textarea
              rows={3}
              value={form.intro}
              onChange={(e) => setForm({ ...form, intro: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y"
            />
          </div>
        </section>

        <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center justify-between gap-6 border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold text-white">Deployment History</h2>
            <button
              type="button"
              onClick={addExperience}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              Register Entry
            </button>
          </div>

          <div className="grid gap-6 mt-6">
            {form.experiences.map((exp, idx) => (
              <article key={exp.id} className="rounded-lg bg-white/[0.02] border border-white/5 p-6 space-y-6 relative overflow-hidden">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <h3 className="text-sm font-semibold text-white">Record Segment {idx + 1}</h3>
                  <button
                    type="button"
                    onClick={() => removeExperience(exp.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    Purge Record
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Designation</label>
                    <input
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, { role: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Organization</label>
                    <input
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, { company: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Timeframe</label>
                    <input
                      value={exp.period}
                      onChange={(e) => updateExperience(exp.id, { period: e.target.value })}
                      placeholder="e.g. 2026 - PRESENT"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium text-gray-400">Coordinates</label>
                    <input
                      value={exp.location}
                      onChange={(e) => updateExperience(exp.id, { location: e.target.value })}
                      placeholder="e.g. REMOTE / SYNC LABS"
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Contract Class</label>
                  <input
                    value={exp.type}
                    onChange={(e) => updateExperience(exp.id, { type: e.target.value })}
                    placeholder="e.g. DEPLOYMENT CONTRACT"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Executive Summary</label>
                  <textarea
                    rows={3}
                    value={exp.summary}
                    onChange={(e) => updateExperience(exp.id, { summary: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Key Deliverables (SEQUENTIAL)</label>
                  <textarea
                    rows={4}
                    value={exp.highlightsText}
                    onChange={(e) => updateExperience(exp.id, { highlightsText: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y font-mono"
                  />
                </div>
              </article>
            ))}

            {form.experiences.length === 0 && (
              <div className="text-center py-16 rounded-lg border border-white/5 border-dashed bg-white/[0.01]">
                <p className="text-gray-500 text-sm">Zero records in stack. Initiate primary deployment entry.</p>
              </div>
            )}
          </div>
        </section>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/10">
          <div className="min-h-[20px]">
            {msg && (
              <p className={`text-sm font-medium px-4 py-2 rounded-lg border ${msg.includes("Failed") ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"}`}>{msg}</p>
            )}
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleReset}
              className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-white/10 text-sm font-medium text-gray-300 hover:bg-white/5 transition-all"
            >
              Defaults
            </button>
            <button
              type="submit"
              disabled={saving || !db}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : null}
              Commit Entry
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
