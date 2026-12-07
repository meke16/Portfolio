import React, { useEffect, useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { User, Image, Link as LinkIcon, Plus, Trash2, Loader2 } from "lucide-react";

import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import ImageUploadField from "../../components/admin/ImageUploadField";

const emptySocials = {
  github: "",
  linkedin: "",
  twitter: "",
  facebook: "",
  tiktok: "",
  instagram: "",
  telegram: "",
  whatsapp: "",
};

export default function AdminProfile() {
  const { db, info, reload } = useFirestorePortfolio();
  const [form, setForm] = useState({
    name: "",
    title: "",
    bio: "",
    email: "",
    profile_image: "",
    heroBadge: "",
    phones: [""],
    locations: [""],
    socials: { ...emptySocials },
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const phones = info?.phones?.length ? info.phones : [""];
    const locations = info?.locations?.length ? info.locations : [""];
    setForm({
      name: info?.name ?? "",
      title: info?.title ?? "",
      bio: info?.bio ?? "",
      email: info?.email ?? "",
      profile_image: info?.profile_image ?? "",
      // Text of the sticker on the hero photo; never-saved profiles show the old default.
      heroBadge: info?.heroBadge ?? "Open to work",
      phones,
      locations,
      socials: { ...emptySocials, ...info?.socials },
    });
  }, [info]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!db) return;
    setSaving(true);
    setMsg("");
    const payload = {
      name: form.name.trim(),
      title: form.title.trim(),
      bio: form.bio.trim(),
      email: form.email.trim(),
      profile_image: form.profile_image.trim(),
      heroBadge: form.heroBadge.trim(),
      phones: form.phones.map((p) => p.trim()).filter(Boolean),
      locations: form.locations.map((l) => l.trim()).filter(Boolean),
      socials: Object.fromEntries(
        Object.entries(form.socials).map(([k, v]) => [k, String(v).trim()])
      ),
    };
    try {
      await setDoc(doc(db, "info", "main"), payload, { merge: true });
      await reload();
      setMsg("Saved to Firestore.");
      setTimeout(() => setMsg(""), 4000);
    } catch (err) {
      setMsg(err?.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const updatePhone = (i, v) => {
    const next = [...form.phones];
    next[i] = v;
    setForm({ ...form, phones: next });
  };
  const updateLoc = (i, v) => {
    const next = [...form.locations];
    next[i] = v;
    setForm({ ...form, locations: next });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-fg/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-fg">Identity Matrix</h1>
          <p className="text-fg-subtle text-sm mt-1">Core profile configuration and nexus points</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-10">
        {/* Basic Information */}
        <section className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-fg/10 pb-4">
            <User className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-fg">Biometric Metadata</h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 mt-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-fg-muted">Legal Identity *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-fg-muted">Professional Title</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. SYSTEMS ARCHITECT"
                className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2 mt-6">
            <label className="text-xs font-medium text-fg-muted">Primary Communication Link *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
            />
          </div>

          <div className="space-y-2 mt-6">
            <label className="text-xs font-medium text-fg-muted">Persona Narrative (Bio)</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none"
            />
          </div>
        </section>

        {/* Visual Identity */}
        <section className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-fg/10 pb-4">
            <Image className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-fg">Visual Authentication</h2>
          </div>
          <div className="rounded-lg bg-fg/[0.02] border border-fg/5 p-6 mt-6">
            <ImageUploadField
              label={<span className="text-xs font-medium text-fg-muted">Portrait Payload</span>}
              folder="profile"
              value={form.profile_image}
              onChange={(url) => setForm({ ...form, profile_image: url })}
              helperText={<span className="text-xs text-fg-subtle">Resolution should be optimized for portal display.</span>}
            />
            <div className="mt-6 space-y-2 border-t border-fg/5 pt-6">
              <label htmlFor="hero-badge" className="text-xs font-medium text-fg-muted">Photo badge</label>
              <input
                id="hero-badge"
                maxLength={40}
                value={form.heroBadge}
                onChange={(e) => setForm({ ...form, heroBadge: e.target.value })}
                placeholder="Open to work"
                className="w-full max-w-sm px-4 py-2.5 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
              />
              <p className="text-xs text-fg-subtle">The sticker on your hero photo. Leave it empty to hide the badge.</p>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-fg/10 pb-4">
            <LinkIcon className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-fg">Nexus Points</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-6">
            {/* Phone Numbers */}
            <div className="space-y-4">
              <label className="text-sm font-medium text-fg-soft flex items-center justify-between">
                Vocal Interface Channels
                <span className="text-xs text-fg-subtle">{form.phones.filter(Boolean).length} Active</span>
              </label>
              <div className="space-y-3">
                {form.phones.map((p, i) => (
                  <div key={i} className="flex gap-3">
                    <input
                      value={p}
                      onChange={(e) => updatePhone(i, e.target.value)}
                      placeholder="+X XXX XXX XXXX"
                      className="flex-1 px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                    {form.phones.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, phones: form.phones.filter((_, j) => j !== i) })
                        }
                        className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, phones: [...form.phones, ""] })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
                Expand Interface
              </button>
            </div>

            {/* Locations */}
            <div className="space-y-4">
              <label className="text-sm font-medium text-fg-soft flex items-center justify-between">
                Geospatial Latent Bases
                <span className="text-xs text-fg-subtle">{form.locations.filter(Boolean).length} Active</span>
              </label>
              <div className="space-y-3">
                {form.locations.map((loc, i) => (
                  <div key={i} className="flex gap-3">
                    <input
                      value={loc}
                      onChange={(e) => updateLoc(i, e.target.value)}
                      placeholder="e.g. ADDIS ABABA, ETHIOPIA"
                      className="flex-1 px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                    />
                    {form.locations.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            locations: form.locations.filter((_, j) => j !== i),
                          })
                        }
                        className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setForm({ ...form, locations: [...form.locations, ""] })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
                Add physical base
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-blue-500/5 border border-blue-500/10 p-6 mt-6">
            <label className="text-sm font-medium text-fg-soft">Direct Synchronous Link (Telegram)</label>
            <input
              value={form.socials.telegram || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  socials: { ...form.socials, telegram: e.target.value },
                })
              }
              placeholder="@YOUR_UID"
              className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all mt-2"
            />
            <p className="text-xs text-blue-400/80 mt-2">Essential: Powers the persistent floating interface uplink.</p>
          </div>
        </section>

        {/* Social Matrix */}
        <section className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center gap-3 border-b border-fg/10 pb-4">
            <LinkIcon className="w-5 h-5 text-accent" strokeWidth={1.5} />
            <h2 className="text-xl font-bold text-fg">Social Network Indices</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 mt-6">
            {Object.keys(emptySocials).filter(k => k !== "telegram").map((key) => (
              <div key={key} className="space-y-2">
                <label className="text-xs font-medium text-fg-muted">{key}</label>
                <input
                  value={form.socials[key] || ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      socials: { ...form.socials, [key]: e.target.value },
                    })
                  }
                  placeholder={`https://${key}.com/your-uid`}
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>
            ))}
          </div>
        </section>

        {/* Status & Actions */}
        <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 shadow-premium-sm sticky bottom-6 z-20">
          <div className="flex items-center justify-between gap-8">
            <div className="flex-1">
              {msg && (
                <p className={`text-sm font-medium ${msg.includes("fail") ? "text-red-400" : "text-accent"}`}>
                  {msg}
                </p>
              )}
              {!msg && <p className="text-sm text-fg-subtle">Waiting for parity commit...</p>}
            </div>
            <button
              type="submit"
              disabled={saving || !db}
              className="inline-flex items-center gap-3 px-6 py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all shadow-premium-accent disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} /> : null}
              Commit to Mainframe
            </button>
          </div>
        </div>
      </form>
    </div>

  );
}
