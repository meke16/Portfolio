import React, { useMemo, useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptyForm = { name: "", logo: "", category: "", skillType: "hard", proficiency: 70 };
const NEW_CATEGORY_VALUE = "__new__";

export default function AdminSkills() {
  const { db, skills, reload } = useFirestorePortfolio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [categoryMode, setCategoryMode] = useState("existing");
  const [deleteId, setDeleteId] = useState(null);

  const groupedSkills = useMemo(() => {
    const grouped = { hard: {}, soft: {} };
    (skills || []).forEach((s) => {
      const type = String(s.skillType || "hard").toLowerCase() === "soft" ? "soft" : "hard";
      const category = s.category || "Other";
      if (!grouped[type][category]) grouped[type][category] = [];
      grouped[type][category].push(s);
    });
    return grouped;
  }, [skills]);

  const categoriesByType = useMemo(() => {
    const hard = Object.keys(groupedSkills.hard || {}).sort((a, b) => a.localeCompare(b));
    const soft = Object.keys(groupedSkills.soft || {}).sort((a, b) => a.localeCompare(b));
    return { hard, soft };
  }, [groupedSkills]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setCategoryMode("existing");
    setOpen(true);
  };

  const openEdit = (s) => {
    const type = String(s.skillType || "hard").toLowerCase() === "soft" ? "soft" : "hard";
    const cat = s.category || "";
    const isKnownCategory = (categoriesByType[type] || []).includes(cat);

    setEditing(s);
    setForm({
      name: s.name || "",
      logo: s.logo || "",
      category: cat,
      skillType: type,
      proficiency: Number(s.proficiency) || 70,
    });
    setCategoryMode(isKnownCategory ? "existing" : "new");
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setCategoryMode("existing");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !form.name.trim()) return;
    const payload = {
      name: form.name.trim(),
      logo: form.logo.trim(),
      category: form.category.trim() || "Other",
      skillType: form.skillType === "soft" ? "soft" : "hard",
      proficiency: Math.min(100, Math.max(0, Number(form.proficiency) || 0)),
    };
    try {
      if (editing) {
        await updateDoc(doc(db, "skills", editing.id), payload);
      } else {
        await addDoc(collection(db, "skills"), payload);
      }
      await reload();
      close();
    } catch (err) {
      window.alert(err?.message || "Save failed");
    }
  };

  const confirmDelete = async () => {
    if (deleteId == null || !db) return;
    try {
      await deleteDoc(doc(db, "skills", deleteId));
      await reload();
      setDeleteId(null);
    } catch (err) {
      window.alert(err?.message || "Delete failed");
    }
  };

  const typeCategories = categoriesByType[form.skillType] || [];
  const categorySelectValue = categoryMode === "new"
    ? NEW_CATEGORY_VALUE
    : (form.category || "");

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Skills Arsenal</h1>
          <p className="text-gray-500 text-sm mt-1">Technical capability indexing</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!db}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent disabled:opacity-50"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Register new skill
        </button>
      </div>

      {skills.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 py-20 text-center shadow-premium-sm">
          <p className="text-gray-500 text-sm">No assets indexed.</p>
          <p className="text-xs text-gray-600 mt-2">Initialize your professional stack.</p>
        </div>
      ) : (
        <div className="space-y-12">
          {[{ key: "hard", title: "Core Technologies" }, { key: "soft", title: "Interpersonal Stack" }].map((section) => {
            const categories = Object.keys(groupedSkills[section.key] || {});
            if (!categories.length) return null;
            return (
              <div key={section.key} className="space-y-8">
                <h2 className="text-2xl font-bold text-white border-l-4 border-accent pl-4">
                  {section.title}
                </h2>
                {categories.map((cat) => {
                  const list = groupedSkills[section.key][cat] || [];
                  if (!list.length) return null;
                  return (
                    <div key={`${section.key}-${cat}`} className="space-y-4">
                      <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wider">{cat}</h3>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {list.map((skill) => (
                          <div
                            key={skill.id}
                            className="group rounded-lg bg-white/[0.02] border border-white/5 p-5 flex gap-4 shadow-premium-sm transition-all"
                          >
                            <div className="shrink-0">
                              {skill.logo ? (
                                <div className="w-12 h-12 rounded-lg border border-white/10 bg-white/[0.02] p-2">
                                  <img
                                    src={skill.logo}
                                    alt=""
                                    className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all opacity-80 group-hover:opacity-100 invert"
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-12 rounded-lg border border-white/10 bg-black flex items-center justify-center text-lg font-bold text-white">
                                  {skill.name?.charAt(0)}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0 space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-semibold text-sm text-white truncate">{skill.name}</h4>
                                <div className="flex gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openEdit(skill)}
                                    className="p-1.5 rounded border border-white/10 text-gray-300 hover:bg-white/5 transition-all"
                                  >
                                    <Pencil className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteId(skill.id)}
                                    className="p-1.5 rounded border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                  </button>
                                </div>
                              </div>
                              <div className="space-y-1.5">
                                <div className="flex justify-between text-xs text-gray-500">
                                  <span>Efficiency</span>
                                  <span className="text-accent">{skill.proficiency}%</span>
                                </div>
                                <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-accent transition-all duration-1000"
                                    style={{ width: `${skill.proficiency}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-white/10 shadow-premium-lg overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 z-10 bg-gray-900">
              <h2 className="text-xl font-bold text-white">
                {editing ? "Modify Skill" : "Define Skill"}
              </h2>
              <button
                type="button"
                onClick={close}
                className="p-2 rounded-lg border border-white/10 text-gray-300 hover:bg-white/5 transition-all"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Archetype</label>
                <select
                  value={form.skillType}
                  onChange={(e) => {
                    setCategoryMode("existing");
                    setForm({
                      ...form,
                      skillType: e.target.value,
                      category: "",
                    });
                  }}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                >
                  <option value="hard">TECHNICAL ASSET</option>
                  <option value="soft">COGNITIVE ASSET</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Classification</label>
                <select
                  value={categorySelectValue}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === NEW_CATEGORY_VALUE || value === "") {
                      setCategoryMode(value === NEW_CATEGORY_VALUE ? "new" : "existing");
                      setForm({ ...form, category: "" });
                      return;
                    }
                    setCategoryMode("existing");
                    setForm({ ...form, category: value });
                  }}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                >
                  <option value="">SELECT INDEX</option>
                  {typeCategories.map((category) => (
                    <option key={category} value={category}>{category.toUpperCase()}</option>
                  ))}
                  <option value={NEW_CATEGORY_VALUE}>+ NEW CLASSIFICATION</option>
                </select>
              </div>
              {categoryMode === "new" && (
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">New Index Identity</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. INFRASTRUCTURE"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Skill Identity *</label>
                <input
                  required
                  placeholder="e.g. REACT.JS"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="rounded-lg bg-white/[0.02] border border-white/5 p-6">
                <ImageUploadField
                  folder="skills"
                  value={form.logo}
                  onChange={(url) => setForm({ ...form, logo: url })}
                />
                <p className="text-xs text-gray-500 mt-4">Input stream requirement: SVG/PNG.</p>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-gray-400">
                    Efficiency rating
                  </label>
                  <span className="text-xs font-semibold text-accent bg-accent/5 px-2 py-1 rounded border border-accent/10">{form.proficiency}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={form.proficiency}
                  onChange={(e) =>
                    setForm({ ...form, proficiency: Number(e.target.value) })
                  }
                  className="w-full h-2 rounded-full bg-white/5 appearance-none cursor-pointer accent-accent"
                />
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 rounded-lg border border-white/10 text-sm font-medium text-gray-300 hover:bg-white/5 transition-all"
                >
                  Terminate
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent"
                >
                  {editing ? "Update Ledger" : "Commit Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId != null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-white/10 p-6 shadow-premium-lg">
            <h3 className="text-xl font-bold text-white">Purge Skill?</h3>
            <p className="text-sm text-gray-400 mt-4">Warning: Irreversible deletion of professional asset.</p>
            <div className="flex justify-end gap-4 mt-10">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-white/10 text-sm font-medium text-gray-300 hover:bg-white/5 transition-all"
              >
                Abort
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all"
              >
                Purge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

  );
}
