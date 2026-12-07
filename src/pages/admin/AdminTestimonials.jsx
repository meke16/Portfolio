import React, { useEffect, useState } from "react";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, X, Quote, Copy, Check, CheckCircle2 } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptyForm = { name: "", role: "", quote: "", avatar: "" };

export default function AdminTestimonials() {
  const { db, testimonials, reload } = useFirestorePortfolio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [copied, setCopied] = useState(false);
  const [recipientName, setRecipientName] = useState("");

  useEffect(() => {
    if (!db) return;
    getDocs(collection(db, "testimonialSubmissions"))
      .then((snapshot) => {
        setSubmissions(
          snapshot.docs
            .map((submission) => ({ id: submission.id, ...submission.data(), ref: submission.ref }))
            .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
        );
      })
      .catch((err) => {
        console.error("[Testimonials] submissions load failed:", err);
      });
  }, [db]);

  const shareLink = `${window.location.origin}/testimonials/write`;
  const personalizedLink = `${shareLink}?${new URLSearchParams({ name: recipientName.trim() }).toString()}`;

  const copyShareLink = async (link = shareLink) => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const approveSubmission = async (submission) => {
    if (!db) return;
    try {
      await addDoc(collection(db, "testimonials"), {
        name: submission.name,
        role: submission.role || "",
        quote: submission.quote,
        avatar: submission.avatar || "",
        approvedAt: new Date(),
      });
      await deleteDoc(doc(db, "testimonialSubmissions", submission.id));
      setSubmissions((current) => current.filter((item) => item.id !== submission.id));
      await reload();
    } catch (err) {
      window.alert(err?.message || "Approval failed");
    }
  };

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
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-fg/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-fg">External Validation</h1>
          <p className="text-fg-subtle text-sm mt-1">Social proof index and testimonial management</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => copyShareLink()} className="inline-flex items-center gap-2 rounded-lg border border-fg/10 px-4 py-3 text-sm font-semibold text-fg-soft hover:bg-fg/5">
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? "Link copied" : "Copy request link"}
          </button>
          <button
            type="button"
            onClick={openCreate}
            disabled={!db}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent disabled:opacity-50"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            Add manually
          </button>
        </div>
      </div>

      <section className="rounded-xl border border-fg/10 bg-fg/[0.03] p-5">
        <h2 className="text-sm font-bold text-fg">Create a personal request link</h2>
        <p className="mt-1 text-xs text-fg-subtle">The recipient’s name will be prefilled, and they can add their role on the form.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <input value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Person’s name" className="rounded-lg border border-fg/10 bg-fg/5 px-3 py-2.5 text-sm text-fg outline-none focus:border-accent/60" />
          <button type="button" disabled={!recipientName.trim()} onClick={() => copyShareLink(personalizedLink)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-on-accent hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50">
            <Copy className="h-4 w-4" /> Copy personal link
          </button>
        </div>
      </section>

      {submissions.length > 0 && (
        <section className="rounded-xl border border-amber-500/20 bg-amber-500/[0.04] p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-fg">Pending requests</h2>
              <p className="mt-1 text-xs text-fg-subtle">Review these before they appear publicly.</p>
            </div>
            <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">{submissions.length}</span>
          </div>
          <div className="mt-4 space-y-3">
            {submissions.map((submission) => (
              <div key={submission.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-fg/10 bg-canvas/50 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fg">{submission.name} <span className="font-normal text-fg-subtle">{submission.role ? `· ${submission.role}` : ""}</span></p>
                  <p className="mt-1 text-sm leading-6 text-fg-muted">{submission.quote}</p>
                </div>
                <button type="button" onClick={() => approveSubmission(submission)} className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20">
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {testimonials.length === 0 ? (
        <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 py-20 text-center shadow-premium-sm">
          <p className="text-fg-subtle text-sm">Zero endorsements documented.</p>
          <p className="text-xs text-fg-faint mt-2">Initiate primary social validation entry.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-8">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 flex flex-col gap-6 shadow-premium-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-4 border-b border-fg/10 pb-4">
                <Quote className="w-8 h-8 text-fg opacity-10 shrink-0" strokeWidth={1.5} />
                <div className="flex shrink-0 gap-3">
                  <button
                    type="button"
                    onClick={() => openEdit(t)}
                    className="p-2 rounded-lg border border-fg/10 text-blue-400 hover:bg-blue-500/10 transition-all"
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
              <p className="text-sm text-fg-soft leading-relaxed italic border-l-2 border-fg/10 pl-4">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-4 pt-4 border-t border-fg/10">
                {t.avatar ? (
                  <div className="w-14 h-14 rounded-lg border border-fg/10 overflow-hidden bg-canvas">
                    <img src={t.avatar} alt="" className="w-full h-full object-cover grayscale opacity-80 group-hover:opacity-100 group-hover:grayscale-0 transition-all" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-lg border border-fg/10 bg-fg/[0.02] flex items-center justify-center text-fg text-sm font-bold">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                )}
                <div>
                  <p className="text-fg text-sm font-semibold">{t.name}</p>
                  <p className="text-fg-subtle text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-scrim/80 backdrop-blur-[2px]">
          <div className="w-full max-w-lg rounded-xl bg-surface border border-fg/10 shadow-premium-lg">
            <div className="flex items-center justify-between p-6 border-b border-fg/10 sticky top-0 z-10 bg-surface">
              <h2 className="text-xl font-bold text-fg">
                {editing ? "Modify endorsement" : "New endorsement draft"}
              </h2>
              <button
                type="button"
                onClick={close}
                className="p-2 rounded-lg border border-fg/10 text-fg-soft hover:bg-fg/5 transition-all"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">Source Identity *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. JANE DOE"
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">Designation / Affiliation</label>
                <input
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. CTO AT ACME INC"
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">Transmission Payload (Quote) *</label>
                <textarea
                  required
                  rows={4}
                  value={form.quote}
                  onChange={(e) => setForm({ ...form, quote: e.target.value })}
                  placeholder="Primary social verification content..."
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
                />
              </div>
              <div className="rounded-lg bg-fg/[0.02] border border-fg/5 p-6">
                <ImageUploadField
                  folder="testimonials"
                  value={form.avatar}
                  onChange={(url) => setForm({ ...form, avatar: url })}
                />
                <p className="text-xs text-fg-subtle mt-4">Optional visual identity verification.</p>
              </div>
              <div className="flex justify-end gap-4 pt-6 border-t border-fg/10">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 rounded-lg border border-fg/10 text-sm font-medium text-fg-soft hover:bg-fg/5 transition-all"
                >
                  Abort
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent"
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-scrim/90 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-surface border border-fg/10 p-6 shadow-premium-lg">
            <h3 className="text-xl font-bold text-fg">Purge endorsement record?</h3>
            <p className="text-sm text-fg-muted mt-4">Warning: Irreversible clearance from validation index.</p>
            <div className="flex justify-end gap-4 mt-10">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-fg/10 text-sm font-medium text-fg-soft hover:bg-fg/5 transition-all"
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
