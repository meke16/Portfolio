import React, { useEffect, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { BookOpen, Loader2 } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import { normalizeAboutContent } from "../../contentSchemas";

function toTextarea(value) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function parseTextarea(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseJourney(text) {
  return String(text || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [left, description] = line.split("|").map((part) => part?.trim());
      const [title, period] = String(left || "")
        .split(" - ")
        .map((part) => part?.trim());
      return {
        title: title || "",
        period: period || "",
        description: description || "",
      };
    })
    .filter((item) => item.title || item.description);
}

export default function AdminAbout() {
  const { db, about, reload } = useFirestorePortfolio();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({
    headline: "",
    overview: "",
    journeyText: "",
    focusAreasText: "",
    principlesText: "",
  });

  useEffect(() => {
    setForm({
      headline: about?.headline || "",
      overview: about?.overview || "",
      journeyText: (about?.journey || [])
        .map((item) => `${item.title}${item.period ? ` - ${item.period}` : ""} | ${item.description || ""}`)
        .join("\n"),
      focusAreasText: toTextarea(about?.focusAreas),
      principlesText: toTextarea(about?.principles),
    });
  }, [about]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setMsg("");
    const payload = normalizeAboutContent({
      headline: form.headline,
      overview: form.overview,
      journey: parseJourney(form.journeyText),
      focusAreas: parseTextarea(form.focusAreasText),
      principles: parseTextarea(form.principlesText),
    });

    try {
      await setDoc(doc(db, "content", "about"), payload, { merge: true });
      await reload();
      setMsg("About content saved.");
    } catch (err) {
      setMsg(err?.message || "Failed to save about content.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-10">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-white">Institutional Archive</h1>
        <p className="text-gray-500 text-sm mt-1">
          Managing Firestore document: <code className="bg-white/5 text-white/50 px-2 py-0.5 border border-white/10">content/about</code>
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <BookOpen className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-white">Core Protocol</h2>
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
            <label className="text-xs font-medium text-gray-400">Executive Overview</label>
            <textarea
              rows={5}
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y"
            />
          </div>
        </section>

        <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold text-white">Operational Journey</h2>
            <span className="text-xs text-gray-500">Protocol: Title - Period | Description</span>
          </div>
          <textarea
            rows={7}
            value={form.journeyText}
            onChange={(e) => setForm({ ...form, journeyText: e.target.value })}
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y font-mono mt-6"
          />
        </section>

        <div className="grid md:grid-cols-2 gap-8">
          <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-4">Strategic Focus</h2>
            <textarea
              rows={7}
              placeholder="ONE ITEM PER LINE..."
              value={form.focusAreasText}
              onChange={(e) => setForm({ ...form, focusAreasText: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y mt-6"
            />
          </section>

          <section className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
            <h2 className="text-lg font-bold text-white border-b border-white/10 pb-4">Core Principles</h2>
            <textarea
              rows={7}
              placeholder="ONE ITEM PER LINE..."
              value={form.principlesText}
              onChange={(e) => setForm({ ...form, principlesText: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y mt-6"
            />
          </section>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-6 border-t border-white/10">
          <div className="min-h-[20px]">
            {msg && (
              <p className={`text-sm font-medium px-4 py-2 rounded-lg border ${msg.includes("Failed") ? "bg-red-500/10 border-red-500/20 text-red-400" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"}`}>
                {msg}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving || !db}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : null}
            Commit to Archive
          </button>
        </div>
      </form>
    </div>

  );
}
