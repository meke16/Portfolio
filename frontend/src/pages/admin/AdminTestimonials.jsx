import React, { useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, X, Quote } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptyForm = { name: "", role: "", quote: "", avatar: "" };

export default function AdminTestimonials() {
  const { db, testimonials, reload } = useFirestorePortfolio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name || "",
      role: t.role || "",
      quote: t.quote || "",
      avatar: t.avatar || "",
    });
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!db || !form.name.trim() || !form.quote.trim()) return;
    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      quote: form.quote.trim(),
      avatar: form.avatar.trim(),
    };
    try {
      if (editing) {
        await updateDoc(doc(db, "testimonials", editing.id), payload);
      } else {
        await addDoc(collection(db, "testimonials"), payload);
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
      await deleteDoc(doc(db, "testimonials", deleteId));
      await reload();
      setDeleteId(null);
    } catch (err) {
      window.alert(err?.message || "Delete failed");
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">External Validation</h1>
          <p className="text-gray-500 text-sm mt-1">Social proof index and testimonial management</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!db}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent disabled:opacity-50"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Register Endorsement
        </button>
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 py-20 text-center shadow-premium-sm">
          <p className="text-gray-500 text-sm">Zero endorsements documented.</p>
          <p className="text-xs text-gray-600 mt-2">Initiate primary social validation entry.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 flex flex-col gap-6 shadow-premium-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <Quote className="w-8 h-8 text-white opacity-10 shrink-0" strokeWidth={1.5} />
                <div className="flex shrink-0 gap-3">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="p-2 rounded-lg border border-white/10 text-blue-400 hover:bg-blue-500/10 transition-all"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(t.id)}
                    className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed italic border-l-2 border-white/10 pl-4">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-4 pt-4 border-t border-white/10">
                {t.avatar ? (
                  <div className="w-14 h-14 rounded-lg border border-white/10 overflow-hidden bg-black">
                    <img src={t.avatar} alt="" className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:grayscale-0 transition-all" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-lg border border-white/10 bg-white/[0.02] flex items-center justify-center text-white text-sm font-bold">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                )}
                <div>
                  <p className="text-white text-sm font-semibold">{t.name}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-xl bg-gray-900 border border-white/10 shadow-premium-lg">
            <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 z-10 bg-gray-900">
              <h2 className="text-xl font-bold text-white">
                {editing ? "Modify endorsement" : "New endorsement draft"}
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
                <label className="text-xs font-medium text-gray-400">Source Identity *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. JANE DOE"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Designation / Affiliation</label>
                <input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. CTO AT ACME INC"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Transmission Payload (Quote) *</label>
                <textarea
                  required
                  rows={4}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  placeholder="Primary social verification content..."
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
                />
              </div>
              <div className="rounded-lg bg-white/[0.02] border border-white/5 p-6">
                <ImageUploadField
                  folder="testimonials"
                  value={form.avatar}
                  onChange={(url) => setForm({ ...form, avatar: url })}
                />
                <p className="text-xs text-gray-500 mt-4">Optional visual identity verification.</p>
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-white/10">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 rounded-lg border border-white/10 text-sm font-medium text-gray-300 hover:bg-white/5 transition-all"
                >
                  Abort
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent"
                >
                  {editing ? "Commit Update" : "Index Endorsement"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId != null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-white/10 p-6 shadow-premium-lg">
            <h3 className="text-xl font-bold text-white">Purge endorsement record?</h3>
            <p className="text-sm text-gray-400 mt-4">Warning: Irreversible clearance from validation index.</p>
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
