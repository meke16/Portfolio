import React, { useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
} from "firebase/firestore";
import { Plus, Pencil, Trash2, X, CalendarDays, Star } from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptyForm = {
  title: "",
  excerpt: "",
  content: "",
  category: "",
  readTime: "",
  coverImage: "",
  slug: "",
  publishedAt: "",
  externalUrl: "",
  featured: false,
};

function toDateInputValue(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function AdminBlogs() {
  const { db, blogs, reload } = useFirestorePortfolio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const sortedBlogs = [...(Array.isArray(blogs) ? blogs : [])].sort((a, b) => {
    const da = new Date(a?.publishedAt || 0).getTime();
    const dbb = new Date(b?.publishedAt || 0).getTime();
    return dbb - da;
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post);
    setForm({
      title: post.title || "",
      excerpt: post.excerpt || "",
      content: post.content || "",
      category: post.category || "",
      readTime: post.readTime || "",
      coverImage: post.coverImage || "",
      slug: post.slug || "",
      publishedAt: toDateInputValue(post.publishedAt),
      externalUrl: post.externalUrl || "",
      featured: Boolean(post.featured),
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
    if (!db || !form.title.trim()) return;

    const payload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      category: form.category.trim(),
      readTime: form.readTime.trim(),
      coverImage: form.coverImage.trim(),
      slug: form.slug.trim(),
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : "",
      externalUrl: form.externalUrl.trim(),
      featured: Boolean(form.featured),
    };

    try {
      if (editing) {
        try {
          await updateDoc(doc(db, "blogs", editing.id), payload);
        } catch (err) {
          // Document doesn't exist in Firestore yet — create it with the same id
          if (err?.code === "not-found" || (err?.message && err.message.includes("No document"))) {
            await setDoc(doc(db, "blogs", editing.id), payload);
          } else {
            throw err;
          }
        }
      } else {
        await addDoc(collection(db, "blogs"), payload);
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
      await deleteDoc(doc(db, "blogs", deleteId));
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
          <h1 className="text-3xl font-bold text-white">Dispatch Archive</h1>
          <p className="text-gray-500 text-sm mt-1">Editorial content distribution index</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!db}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent disabled:opacity-50"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Initialize dispatch
        </button>
      </div>

      {sortedBlogs.length === 0 ? (
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 py-20 text-center shadow-premium-sm">
          <p className="text-gray-500 text-sm">No editorial assets indexed.</p>
          <p className="text-xs text-gray-600 mt-2">Draft your first professional dispatch.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {sortedBlogs.map((post) => (
            <article
              key={post.id}
              className="group rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 flex flex-col sm:flex-row gap-6 shadow-premium-sm transition-all"
            >
              <div className="shrink-0">
                {post.coverImage ? (
                  <div className="w-32 h-32 rounded-lg border border-white/10 overflow-hidden bg-black">
                    <img
                      src={post.coverImage}
                      alt=""
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300 opacity-80 group-hover:opacity-100"
                    />
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-lg border border-white/10 bg-white/[0.02] flex items-center justify-center text-4xl font-bold text-white">
                    {post.title?.charAt(0)}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-bold text-xl text-white">{post.title}</h3>
                    {post.featured && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-accent text-white px-3 py-1 rounded-md">
                        <Star className="w-3 h-3 fill-current" />
                        Featured
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="p-2 rounded-lg border border-white/10 text-blue-400 hover:bg-blue-500/10 transition-all"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(post.id)}
                      className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  {post.category && <span className="text-xs font-medium bg-white/10 text-gray-300 px-2 py-0.5 rounded">{post.category}</span>}
                  {post.readTime && <span className="border-l border-white/10 pl-4">Metrics: {post.readTime}</span>}
                  {post.publishedAt && (
                    <span className="inline-flex items-center gap-1.5 border-l border-white/10 pl-4">
                      <CalendarDays className="w-3.5 h-3.5" strokeWidth={1.5} />
                      Log: {new Date(post.publishedAt).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">{post.excerpt || post.content}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-[2px]">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-gray-900 border border-white/10 shadow-premium-lg">
            <div className="flex items-center justify-between p-6 border-b border-white/10 sticky top-0 z-10 bg-gray-900">
              <h2 className="text-xl font-bold text-white">
                {editing ? "Modify editorial" : "New dispatch draft"}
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
                <label className="text-xs font-medium text-gray-400">Dispatch Identity *</label>
                <input
                  required
                  placeholder="e.g. THE FUTURE OF NEURAL INTERFACES"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Categorization</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. ENGINEERING"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Transmission latency</label>
                  <input
                    value={form.readTime}
                    onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                    placeholder="e.g. 10 MIN READ"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Activation log date</label>
                  <input
                    type="date"
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-gray-400">Access fragment (Slug)</label>
                  <input
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. neural-interface-v1"
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
              </div>

              <div className="rounded-lg bg-white/[0.02] border border-white/5 p-6">
                <ImageUploadField
                  label={<span className="text-xs font-medium text-gray-400">Primary visual asset</span>}
                  folder="blogs"
                  value={form.coverImage}
                  onChange={(url) => setForm({ ...form, coverImage: url })}
                  helperText={<span className="text-xs text-gray-500">Input stream requirement: PNG/JPG/WebP. High-fidelity only.</span>}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">External distribution target</label>
                <input
                  value={form.externalUrl}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  placeholder="https://medium.com/..."
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
                <p className="text-xs text-gray-500 mt-1">Redirect transmission if specified</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Executive Summary (Excerpt)</label>
                <textarea
                  rows={3}
                  placeholder="Summarize the core narrative payload..."
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-gray-400">Primary Narrative Payload (Content)</label>
                <textarea
                  rows={8}
                  placeholder="Transmit your knowledge..."
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-y"
                />
              </div>

              <label className="flex items-center justify-between gap-4 rounded-lg bg-white/[0.02] border border-white/5 p-4 cursor-pointer hover:bg-white/5 transition-colors">
                <div>
                  <span className="text-sm font-medium text-white">Promote to Featured dispatch</span>
                  <p className="text-xs text-gray-500 mt-1">Primary sequence activation</p>
                </div>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-5 h-5 rounded border border-white/10 bg-white/5 accent-accent"
                />
              </label>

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
                  {editing ? "Commit Update" : "Publish Dispatch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId != null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-gray-900 border border-white/10 p-6 shadow-premium-lg">
            <h3 className="text-xl font-bold text-white">Purge dispatch document?</h3>
            <p className="text-sm text-gray-400 mt-4">Warning: Irreversible data removal from content stream.</p>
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
