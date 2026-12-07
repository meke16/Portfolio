import React, { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, Quote, Send } from "lucide-react";
import { db } from "../firebase";
import { uploadAssetFile } from "../lib/uploadAsset";
import ThemeToggle from "../components/ThemeToggle";

function getInitialForm() {
  const params = new URLSearchParams(window.location.search);
  return {
    name: params.get("name") || "",
    role: params.get("role") || "",
    quote: "",
    avatar: "",
  };
}

export default function TestimonialFormPage() {
  const [form, setForm] = useState(getInitialForm);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!db) {
      setError("The form is temporarily unavailable. Please try again later.");
      return;
    }

    setStatus("saving");
    setError("");
    try {
      await addDoc(collection(db, "testimonialSubmissions"), {
        name: form.name.trim(),
        role: form.role.trim(),
        quote: form.quote.trim(),
        avatar: form.avatar,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setStatus("success");
      setForm(getInitialForm());
    } catch (submissionError) {
      console.error("[Testimonials] submission failed:", submissionError);
      setStatus("idle");
      setError("We could not send your testimonial. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-canvas px-4 py-10 text-fg sm:px-6 lg:py-16">
      <ThemeToggle />
      <div className="mx-auto max-w-2xl">
        <a href="/" className="text-xs font-semibold uppercase tracking-[0.2em] text-accent hover:text-fg">
          Back to portfolio
        </a>
        <div className="mt-10 rounded-2xl border border-fg/10 bg-fg/[0.03] p-6 shadow-premium-lg sm:p-10">
          {status === "success" ? (
            <div className="py-10 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
              <h1 className="mt-5 text-2xl font-bold">Thank you for sharing</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-fg-muted">
                Your testimonial has been sent for review. It will appear on the portfolio after approval.
              </p>
              <a href="/" className="mt-8 inline-flex rounded-lg bg-accent px-5 py-3 text-sm font-semibold hover:bg-accent-hover">
                Return to portfolio
              </a>
            </div>
          ) : (
            <>
              <Quote className="h-8 w-8 text-accent" />
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent">A note from you</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">Share your experience</h1>
              <p className="mt-3 text-sm leading-6 text-fg-muted">
                Tell visitors what it was like working together. Your response will be reviewed before publication.
              </p>

              {error && <p className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="flex flex-col items-center rounded-xl border border-fg/10 bg-fg/[0.03] px-5 py-6 text-center">
                  <p className="text-sm text-fg-soft">Profile photo <span className="text-fg-subtle">(optional)</span></p>
                  <label
                    htmlFor="testimonial-avatar"
                    className={`group relative mt-4 flex h-28 w-28 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-fg/20 bg-fg/5 transition hover:border-accent hover:bg-accent/10 ${uploading || status === "saving" ? "pointer-events-none opacity-60" : ""}`}
                  >
                    {form.avatar ? (
                      <img src={form.avatar} alt="Selected profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-fg-subtle transition group-hover:text-accent">
                        <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 7.5a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.5 20.25a7.5 7.5 0 0 1 15 0" />
                        </svg>
                        <span className="text-[0.625rem] font-semibold uppercase tracking-wider">Add photo</span>
                      </div>
                    )}
                    {form.avatar && <span className="absolute inset-x-0 bottom-0 bg-scrim/70 py-1 text-[0.625rem] font-semibold uppercase tracking-wider text-white opacity-0 transition group-hover:opacity-100">Change</span>}
                    <input
                      id="testimonial-avatar"
                      type="file"
                      accept="image/*"
                      disabled={uploading || status === "saving"}
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        setUploading(true);
                        setError("");
                        try {
                          const avatar = await uploadAssetFile(file, { folder: "testimonials" });
                          setForm((current) => ({ ...current, avatar }));
                        } catch (uploadError) {
                          console.error("[Testimonials] photo upload failed:", uploadError);
                          setError(uploadError?.message || "Photo upload failed.");
                        } finally {
                          setUploading(false);
                          event.target.value = "";
                        }
                      }}
                      className="sr-only"
                    />
                  </label>
                  <p className="mt-3 text-xs text-fg-subtle">{uploading ? "Uploading photo..." : "Click the circle to upload"}</p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="space-y-2 text-sm text-fg-soft">
                    Name *
                    <input required maxLength={120} value={form.name} onChange={update("name")} className="w-full rounded-lg border border-fg/10 bg-fg/5 px-4 py-3 text-fg outline-none transition focus:border-accent/60" />
                  </label>
                  <label className="space-y-2 text-sm text-fg-soft">
                    Role or company
                    <input maxLength={160} value={form.role} onChange={update("role")} className="w-full rounded-lg border border-fg/10 bg-fg/5 px-4 py-3 text-fg outline-none transition focus:border-accent/60" />
                  </label>
                </div>
                <label className="block space-y-2 text-sm text-fg-soft">
                  Your testimonial *
                  <textarea required minLength={20} maxLength={2000} rows={6} value={form.quote} onChange={update("quote")} className="w-full resize-none rounded-lg border border-fg/10 bg-fg/5 px-4 py-3 text-fg outline-none transition focus:border-accent/60" />
                </label>
                <button disabled={status === "saving" || uploading} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60">
                  <Send className="h-4 w-4" />
                  {uploading ? "Uploading photo..." : status === "saving" ? "Sending..." : "Send testimonial"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
