import React, { useState } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Github,
  Star,
  X,
} from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptyForm = {
  title: "",
  description: "",
  images: [],
  url: "",
  github_url: "",
  technologies: "",
  featured: false,
  year: "",
  order: "",
};

export default function AdminProjects() {
  const { db, projects, reload } = useFirestorePortfolio();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    const imgs = Array.isArray(p.image) ? p.image : p.image ? [p.image] : [];
    setForm({
      title: p.title || "",
      description: p.description || "",
      images: imgs,
      url: p.url || "",
      github_url: p.github_url || "",
      technologies: p.technologies || "",
      featured: Boolean(p.featured),
      year: p.year || "",
      order: p.order ?? "",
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
      description: form.description.trim(),
      image: form.images.filter(Boolean),
      url: form.url.trim(),
      github_url: form.github_url.trim(),
      technologies: form.technologies.trim(),
      featured: form.featured,
      year: form.year.trim(),
      order: form.order ? Number(form.order) : 0,
    };
    try {
      if (editing) {
        await updateDoc(doc(db, "projects", editing.id), payload);
      } else {
        await addDoc(collection(db, "projects"), payload);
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
      await deleteDoc(doc(db, "projects", deleteId));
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
          <h1 className="text-3xl font-bold text-fg">Projects</h1>
          <p className="text-fg-subtle text-sm mt-1">Inventory of technical deployments</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          disabled={!db}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent disabled:opacity-50"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          Add new project
        </button>
      </div>

      <div className="grid gap-6">
        {projects.length === 0 ? (
          <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 py-20 text-center shadow-premium-sm">
            <p className="text-fg-subtle text-sm">No assets indexed.</p>
            <p className="text-xs text-fg-faint mt-2">Initialize your first collection.</p>
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="group rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 flex flex-col sm:flex-row gap-6 shadow-premium-sm transition-all"
            >
              <div className="shrink-0">
                {Array.isArray(project.image) && project.image[0] ? (
                  <div className="w-32 h-32 rounded-lg border border-fg/10 overflow-hidden bg-canvas">
                    <img
                      src={project.image[0]}
                      alt=""
                      className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300 opacity-80 group-hover:opacity-100"
                    />
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-lg border border-fg/10 bg-fg/[0.02] flex items-center justify-center text-4xl font-bold text-fg">
                    {project.title?.charAt(0)}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-bold text-xl text-fg">{project.title}</h3>
                    {project.featured && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-accent text-on-accent px-3 py-1 rounded-md">
                        <Star className="w-3 h-3 fill-current" />
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-fg/10 text-fg-soft hover:bg-fg/5 transition-all"
                      >
                        <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    )}
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg border border-fg/10 text-fg-soft hover:bg-fg/5 transition-all"
                      >
                        <Github className="w-4 h-4" strokeWidth={1.5} />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="p-2 rounded-lg border border-fg/10 text-blue-400 hover:bg-blue-500/10 transition-all"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteId(project.id)}
                      className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-fg-muted line-clamp-2 leading-relaxed">{project.description}</p>
                <div className="flex items-center gap-4 border-t border-fg/10 pt-4">
                  <span className="text-xs text-fg-subtle">Priority Index: {project.order ?? 0}</span>
                  {project.year && <span className="text-xs text-fg-subtle border-l border-fg/10 pl-4">Deployment: {project.year}</span>}
                </div>
                {project.technologies && (
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.split(",").map((t, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-md bg-fg/10 text-fg-soft"
                      >
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-scrim/80 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl bg-surface border border-fg/10 shadow-premium-lg">
            <div className="flex items-center justify-between p-6 border-b border-fg/10 sticky top-0 z-10 bg-surface">
              <h2 className="text-xl font-bold text-fg">
                {editing ? "Modify deployment" : "Initial deployment"}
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
                <label className="text-xs font-medium text-fg-muted">Project Identity *</label>
                <input
                  required
                  placeholder="e.g. CORE INFRASTRUCTURE"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">Briefing</label>
                <textarea
                  rows={4}
                  placeholder="Technical summary of the deployment..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
                />
              </div>
              <div className="rounded-lg bg-fg/[0.02] border border-fg/5 p-6">
                <ImageUploadField
                  folder="projects"
                  multiple
                  values={form.images}
                  onValuesChange={(images) => setForm({ ...form, images })}
                />
                <p className="text-xs text-fg-subtle mt-4">Input stream: PNG/JPG. Priority 0 = Primary manifest image.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-fg-muted">Live Deployment</label>
                  <input
                    placeholder="https://..."
                    value={form.url}
                    onChange={(e) => setForm({ ...form, url: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-fg-muted">Source control</label>
                  <input
                    placeholder="https://github.com/..."
                    value={form.github_url}
                    onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">Technical stack</label>
                <input
                  value={form.technologies}
                  onChange={(e) => setForm({ ...form, technologies: e.target.value })}
                  placeholder="REACT, TYPESCRIPT, FIREBASE"
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
                <p className="text-xs text-fg-subtle mt-1">Comma-delimited sequence</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-fg-muted">Timeline</label>
                  <input
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2026"
                    className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-fg-muted">Sort priority index</label>
                  <input
                    type="number"
                    min="0"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    placeholder="0"
                    className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                  />
                </div>
              </div>
              <label className="flex items-center justify-between gap-4 rounded-lg bg-fg/[0.02] border border-fg/5 p-4 cursor-pointer hover:bg-fg/5 transition-colors">
                <div>
                  <span className="text-sm font-medium text-fg">Promote to Featured</span>
                  <p className="text-xs text-fg-subtle mt-1">High-visibility placement activation</p>
                </div>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-5 h-5 rounded border border-fg/10 bg-fg/5 accent-accent"
                />
              </label>
              <div className="flex justify-end gap-4 pt-6 border-t border-fg/10">
                <button
                  type="button"
                  onClick={close}
                  className="px-4 py-2 rounded-lg border border-fg/10 text-sm font-medium text-fg-soft hover:bg-fg/5 transition-all"
                >
                  Terminate
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent"
                >
                  {editing ? "Update Database" : "Commit Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId != null && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-scrim/90 backdrop-blur-[2px]">
          <div className="w-full max-w-md rounded-xl bg-surface border border-fg/10 p-6 shadow-premium-lg">
            <h3 className="text-xl font-bold text-fg">Purge document?</h3>
            <p className="text-sm text-fg-muted mt-4">Warning: Irreversible data removal from core infrastructure.</p>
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
