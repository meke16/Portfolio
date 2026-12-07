import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../firebase";
import AdminLayout from "../components/admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import AdminProfile from "./admin/AdminProfile";
import AdminAbout from "./admin/AdminAbout";
import AdminWorkExperience from "./admin/AdminWorkExperience";
import AdminProjects from "./admin/AdminProjects";
import AdminBlogs from "./admin/AdminBlogs";
import AdminSkills from "./admin/AdminSkills";
import AdminTestimonials from "./admin/AdminTestimonials";
import AdminMessages from "./admin/AdminMessages";
import AdminAnalytics from "./admin/AdminAnalytics";

function useAuthUser() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    if (!auth) {
      setUser(null);
      return undefined;
    }
    return onAuthStateChanged(auth, setUser);
  }, []);
  return user;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      const code = err?.code;
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setError("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many attempts. Try again later.");
      } else if (code === "auth/network-request-failed") {
        setError("Network error. Check your connection.");
      } else {
        setError("Sign-in failed. Create the user in the Firebase console first.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-grid [--grid-size:48px]" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row w-full max-w-4xl bg-canvas/40 backdrop-blur-xl border border-fg/5 rounded-2xl shadow-premium-lg overflow-hidden">
        <div className="flex-1 p-8 md:p-12 border-b md:border-b-0 md:border-r border-fg/5 flex flex-col justify-center bg-gradient-to-br from-accent/[0.03] to-transparent">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-semibold uppercase tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Secure Access
            </div>
            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center text-on-accent text-xl font-bold shadow-premium-accent">
              CP
            </div>
            <div className="w-10 h-0.5 bg-accent/60 rounded-full" />
            <p className="text-sm text-fg-muted max-w-xs leading-relaxed">
              Manage your projects, content, and analytics from a single command center.
            </p>
          </div>
          <div className="mt-10 pt-8 border-t border-fg/5">
            <p className="text-[10px] font-medium text-fg-faint tracking-wider">
              Authorized administrators only
            </p>
          </div>
        </div>

        <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-fg tracking-tight">Sign in</h2>
              <p className="text-sm text-fg-subtle">Enter your credentials to continue.</p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-fg-muted">Email</label>
                <input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-fg-muted">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-fg/5 border border-fg/10 text-fg text-sm placeholder:text-fg-faint focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-accent text-on-accent text-sm font-semibold hover:bg-accent-hover transition-all disabled:opacity-50 shadow-premium-accent flex items-center justify-center gap-2"
              >
                {loading ? (
                  "Authenticating..."
                ) : (
                  <>
                    Sign in
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                    </svg>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function FirebaseMissing() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-6">
      <p className="text-amber-400 text-center max-w-md text-sm">
        Firebase is not configured. Copy <code className="text-fg-muted">.env.example</code> to{" "}
        <code className="text-fg-muted">.env</code> in the project root and set all{" "}
        <code className="text-fg-muted">VITE_FIREBASE_*</code> variables, then restart{" "}
        <code className="text-fg-muted">npm run dev</code>.
      </p>
    </div>
  );
}

function Admin() {
  const user = useAuthUser();
  const navigate = useNavigate();

  if (!auth) {
    return <FirebaseMissing />;
  }

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <p className="text-fg-subtle text-sm">Loading...</p>
      </div>
    );
  }

  if (!user) return <Login />;

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/admin");
  };

  return (
    <Routes>
      <Route element={<AdminLayout onLogout={handleLogout} />}>
        <Route index element={<AdminDashboard />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="about" element={<AdminAbout />} />
        <Route path="experience" element={<AdminWorkExperience />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="blogs" element={<AdminBlogs />} />
        <Route path="skills" element={<AdminSkills />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Route>
    </Routes>
  );
}

export default Admin;
