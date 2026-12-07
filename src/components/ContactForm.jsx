import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { db } from "../firebase";
import Section from "./Section";

const genId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => String(x).trim()).filter(Boolean);

const FIELD =
  "w-full rounded-control border-2 border-line bg-surface-2 px-3.5 py-2.5 text-fg outline-none transition-all placeholder:text-fg-faint focus:border-accent";
const LABEL = "mb-1.5 block font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle";

function ContactForm({ info, id = "contact", index, label = "Contact" }) {
  const firestoreReady = Boolean(db);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState({ message: "", type: "" });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firestoreReady) {
      setStatus({ message: "Contact form needs Firebase (configure .env).", type: "error" });
      return;
    }
    setIsLoading(true);
    setStatus({ message: "Sending...", type: "info" });

    try {
      const conversationId = genId();
      await addDoc(collection(db, "messages"), {
        ...formData,
        conversationId,
        direction: "inbound",
        source: "portfolio",
        read: false,
        createdAt: serverTimestamp(),
      });

      // Show success immediately — email sends in background
      setStatus({ message: "Message sent — I'll get back to you soon.", type: "success" });
      setFormData({ name: "", email: "", subject: "", message: "" });

      fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      }).catch(() => {}); // silent — message is already saved to Firestore
    } catch {
      setStatus({ message: "Connection error. Try again.", type: "error" });
    } finally {
      setIsLoading(false);
    }

    setTimeout(() => setStatus({ message: "", type: "" }), 5000);
  };

  const statusStyle = {
    success: "border-accent/40 bg-accent/10 text-accent",
    error: "border-red-400/40 bg-red-500/10 text-red-400",
    info: "border-line bg-fg/5 text-fg-muted",
  };

  const emails = asList(info?.email);
  const phones = asList(info?.phones);
  const locations = asList(info?.locations);
  const channels = [
    ...emails.map((v) => ({ icon: Mail, label: "Email", value: v, href: `mailto:${v}` })),
    ...phones.map((v) => ({ icon: Phone, label: "Phone", value: v, href: `tel:${v.replace(/\s+/g, "")}` })),
    ...locations.map((v) => ({ icon: MapPin, label: "Location", value: v })),
  ];

  return (
    <Section
      id={id}
      index={index}
      label={label}
      title="Let's work together"
      intro="Have a project, a role, or just a question? Send a message — include some context, a timeline, and your goals and I'll reply within 24 hours."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {channels.length > 0 && (
          <div className="space-y-6 lg:col-span-5">
            <ul className="neo-outline divide-y divide-line">
              {channels.map(({ icon: Icon, label: name, value, href }) => {
                const body = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-accent/10 text-accent">
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">{name}</span>
                      <span className="block font-medium text-fg [overflow-wrap:anywhere] max-sm:text-sm">{value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={`${name}-${value}`}>
                    {href ? (
                      <a href={href} className="flex items-center gap-4 p-4 transition-colors hover:bg-fg/[0.04]">
                        {body}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 p-4">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="flex items-center gap-3 font-mono text-[0.6875rem] uppercase tracking-[0.18em] text-fg-subtle">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" aria-hidden="true" />
              Usually replies within 24 hours
            </p>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className={`contact-panel neo-card space-y-5 p-6 sm:p-8 ${channels.length ? "lg:col-span-7" : "lg:col-span-12"}`}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className={LABEL}>Name *</label>
              <input id="contact-name" name="name" autoComplete="name" value={formData.name} onChange={handleChange} required className={FIELD} placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="contact-email" className={LABEL}>Email *</label>
              <input id="contact-email" name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required className={FIELD} placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className={LABEL}>Subject *</label>
            <input id="contact-subject" name="subject" value={formData.subject} onChange={handleChange} required className={FIELD} placeholder="Project inquiry, collaboration…" />
          </div>
          <div>
            <label htmlFor="contact-message" className={LABEL}>Message *</label>
            <textarea id="contact-message" name="message" rows={6} value={formData.message} onChange={handleChange} required className={`${FIELD} resize-none`} placeholder="Tell me about your idea…" />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="neo-btn flex w-full items-center justify-center gap-2 py-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-on-accent border-t-transparent" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                Send message
                <Send className="h-4 w-4" />
              </>
            )}
          </button>

          <div aria-live="polite">
            {status.message && (
              <p className={`border px-4 py-3 text-sm font-medium ${statusStyle[status.type]}`}>{status.message}</p>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}

export { ContactForm };
export default ContactForm;
