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
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] px-4 relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row w-full max-w-4xl bg-black/40 backdrop-blur-xl border border-white/5 rounded-2xl shadow-premium-lg overflow-hidden">
        <div className="flex-1 p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-center bg-gradient-to-br from-accent/[0.03] to-transparent">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-semibold uppercase tracking-widest">
              <div className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Secure Access
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight text-white tracking-tight">
              Cher
              <br />
              <span className="text-accent">Portfolio</span>
            </h1>
            <div className="w-10 h-0.5 bg-accent/60 rounded-full" />
            <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
              Manage your projects, content, and analytics from a single command center.
            </p>
          </div>
          <div className="mt-10 pt-8 border-t border-white/5">
            <p className="text-[10px] font-medium text-gray-600 tracking-wider">
              Authorized administrators only
            </p>
          </div>
        </div>

        <div className="flex-1 p-8 md:p-12 flex flex-col justify-center">
          <div className="max-w-sm mx-auto w-full space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-white tracking-tight">Sign in</h2>
              <p className="text-sm text-gray-500">Enter your credentials to continue.</p>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400">Email</label>
                <input
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-gray-400">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all disabled:opacity-50 shadow-premium-accent flex items-center justify-center gap-2"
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
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-6">
      <p className="text-amber-400 text-center max-w-md text-sm">
        Firebase is not configured. Copy <code className="text-gray-400">.env.example</code> to{" "}
        <code className="text-gray-400">.env</code> in the frontend folder and set all{" "}
        <code className="text-gray-400">VITE_FIREBASE_*</code> variables, then restart{" "}
        <code className="text-gray-400">npm run dev</code>.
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
      <div className="min-h-screen flex items-center justify-center bg-gray-950">
        <p className="text-gray-500 text-sm">Loading...</p>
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
