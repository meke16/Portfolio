import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { collection, getDocs, query, orderBy, where } from "firebase/firestore";
import {
  FolderKanban,
  Wrench,
  User,
  Mail,
  ArrowRight,
  BarChart3,
  Activity,
  Eye,
  Clock,
  MessageCircle,
} from "lucide-react";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";

function StatCard({ title, value, icon: Icon, to, accent }) {
  const inner = (
    <div className="group relative bg-white/[0.03] backdrop-blur-sm border border-white/5 rounded-xl p-6 hover:bg-white/[0.06] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer h-full min-h-32 shadow-premium-sm hover:shadow-premium">
      <div className="flex h-full flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              {title}
            </p>
            <p className="text-3xl font-bold text-white mt-1.5 tabular-nums leading-none tracking-tight">
              {value}
            </p>
          </div>
          <div className={`p-3 rounded-xl bg-gradient-to-br ${accent} shadow-premium-sm shrink-0`}>
            <Icon className="w-5 h-5 text-white" strokeWidth={2} />
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 group-hover:text-accent transition-colors">
          View details
          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

function formatTimeAgo(timestamp) {
  if (!timestamp?.toDate) return "";
  const now = new Date();
  const then = timestamp.toDate();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return then.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function AdminDashboard() {
  const { db, info, projects, skills, reload } = useFirestorePortfolio();
  const [msgTotal, setMsgTotal] = useState(0);
  const [msgUnread, setMsgUnread] = useState(0);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [recentMessages, setRecentMessages] = useState([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [weekLabels, setWeekLabels] = useState([]);
  const [weekData, setWeekData] = useState([]);

  useEffect(() => {
    if (!db) {
      setMsgTotal(0);
      setMsgUnread(0);
      return;
    }
    getDocs(collection(db, "messages"))
      .then((snap) => {
        const list = snap.docs.map((d) => d.data());
        setMsgTotal(snap.size);
        setMsgUnread(list.filter((m) => !m.read).length);
      })
      .catch(() => {
        setMsgTotal(0);
        setMsgUnread(0);
      });
  }, [db, reload]);

  useEffect(() => {
    if (!db) return;
    loadAnalytics();
    loadRecentMessages();
  }, [db]);

  const loadAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const q = query(
        collection(db, "analytics"),
        where("timestamp", ">=", sevenDaysAgo),
        orderBy("timestamp", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setAnalyticsData(data);

      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dailyViews = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toDateString();
        dailyViews[key] = 0;
      }
      data.forEach((item) => {
        if (item.type === "pageview" && item.timestamp?.toDate) {
          const key = item.timestamp.toDate().toDateString();
          if (dailyViews[key] !== undefined) dailyViews[key]++;
        }
      });
      const labels = Object.keys(dailyViews).map((k) => dayNames[new Date(k).getDay()]);
      const values = Object.values(dailyViews);
      setWeekLabels(labels);
      setWeekData(values);
    } catch (e) {
      console.error("Dashboard analytics load error:", e);
      setWeekLabels([]);
      setWeekData([]);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const loadRecentMessages = async () => {
    try {
      const q = query(
        collection(db, "messages"),
        where("direction", "==", "inbound"),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const msgs = snapshot.docs.slice(0, 5).map((d) => ({ id: d.id, ...d.data() }));
      setRecentMessages(msgs);
    } catch (e) {
      setRecentMessages([]);
    }
  };

  const uniqueVisitors = useMemo(() => {
    const sessions = new Set();
    analyticsData.forEach((d) => {
      if (d.sessionId) sessions.add(d.sessionId);
    });
    return sessions.size;
  }, [analyticsData]);

  const totalPageViews = useMemo(() => {
    return analyticsData.filter((d) => d.type === "pageview").length;
  }, [analyticsData]);

  const avgDuration = useMemo(() => {
    const durations = analyticsData.filter((d) => d.type === "page_duration");
    if (durations.length === 0) return 0;
    const total = durations.reduce((acc, d) => acc + (d.durationSeconds || 0), 0);
    return Math.round(total / durations.length);
  }, [analyticsData]);

  const maxVal = Math.max(...weekData, 1);

  return (
    <div className="space-y-8 pb-10">
      {/* Hero */}
      <div className="relative rounded-xl bg-gradient-to-br from-accent/10 via-black to-black border border-white/5 p-8 md:p-10 overflow-hidden shadow-premium-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
        <div className="relative z-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-accent">
            Portfolio Command Center
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-white mt-2 tracking-tight">
            Welcome back{info?.name ? `, ${info.name}` : ""}
          </h1>
          <p className="text-sm text-gray-400 mt-2 max-w-xl">
            System synced. All collections operational.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/admin/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-dim transition-all shadow-premium-accent"
            >
              Manage projects
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
            <Link
              to="/admin/messages"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm font-semibold hover:bg-white/10 transition-all"
            >
              Review inbox
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Projects"
          value={projects?.length ?? 0}
          icon={FolderKanban}
          accent="from-blue-600 to-blue-800"
          to="/admin/projects"
        />
        <StatCard
          title="Skills"
          value={skills?.length ?? 0}
          icon={Wrench}
          accent="from-emerald-600 to-emerald-800"
          to="/admin/skills"
        />
        <StatCard
          title="Messages"
          value={msgUnread > 0 ? `${msgUnread} unread` : msgTotal}
          icon={Mail}
          accent="from-orange-600 to-orange-800"
          to="/admin/messages"
        />
        <StatCard
          title="Profile"
          value={info?.name ? "Active" : "Incomplete"}
          icon={User}
          accent="from-violet-600 to-violet-800"
          to="/admin/profile"
        />
      </div>

      {/* Quick Analytics Widget */}
      <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-accent" strokeWidth={2} />
            Quick Analytics
          </h2>
          <Link
            to="/admin/analytics"
            className="text-xs font-semibold text-accent hover:text-accent-dim transition-colors"
          >
            Full report →
          </Link>
        </div>
        {loadingAnalytics ? (
          <p className="text-sm text-gray-500">Loading analytics...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white/[0.03] rounded-lg border border-white/5 p-4">
              <div className="flex items-center gap-2.5 text-gray-400 mb-2">
                <Eye className="w-4 h-4" strokeWidth={2} />
                <span className="text-xs font-medium uppercase tracking-wider">Page Views</span>
              </div>
              <p className="text-2xl font-bold text-white">{totalPageViews}</p>
              <p className="text-xs text-gray-500 mt-0.5">Last 7 days</p>
            </div>
            <div className="bg-white/[0.03] rounded-lg border border-white/5 p-4">
              <div className="flex items-center gap-2.5 text-gray-400 mb-2">
                <User className="w-4 h-4" strokeWidth={2} />
                <span className="text-xs font-medium uppercase tracking-wider">Visitors</span>
              </div>
              <p className="text-2xl font-bold text-white">{uniqueVisitors}</p>
              <p className="text-xs text-gray-500 mt-0.5">Unique sessions</p>
            </div>
            <div className="bg-white/[0.03] rounded-lg border border-white/5 p-4">
              <div className="flex items-center gap-2.5 text-gray-400 mb-2">
                <Clock className="w-4 h-4" strokeWidth={2} />
                <span className="text-xs font-medium uppercase tracking-wider">Avg Duration</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {avgDuration < 60 ? `${avgDuration}s` : `${Math.floor(avgDuration / 60)}m ${avgDuration % 60}s`}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Per session</p>
            </div>
          </div>
        )}
      </div>

      {/* Mini Chart + Activity Feed */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Mini Chart */}
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <h2 className="text-base font-bold text-white flex items-center gap-2.5 mb-6">
            <Activity className="w-5 h-5 text-accent" strokeWidth={2} />
            7-Day Page Views
          </h2>
          {loadingAnalytics ? (
            <p className="text-sm text-gray-500">Loading chart...</p>
          ) : weekData.length === 0 || weekData.every((v) => v === 0) ? (
            <p className="text-sm text-gray-500">No data available yet.</p>
          ) : (
            <div className="flex items-end gap-2.5 h-36 pt-2">
              {weekLabels.map((label, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-xs font-semibold text-gray-400">{weekData[i]}</span>
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-accent/80 to-accent/30 transition-all duration-500 hover:from-accent hover:to-accent/60"
                    style={{ height: `${(weekData[i] / maxVal) * 100}%`, minHeight: weekData[i] > 0 ? '8px' : '0px' }}
                  />
                  <span className="text-[10px] font-medium text-gray-500">{label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity Feed */}
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2.5">
              <MessageCircle className="w-5 h-5 text-accent" strokeWidth={2} />
              Recent Messages
            </h2>
            <Link
              to="/admin/messages"
              className="text-xs font-semibold text-accent hover:text-accent-dim transition-colors"
            >
              All messages →
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-sm text-gray-500">No messages yet.</p>
          ) : (
            <ul className="space-y-3">
              {recentMessages.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors"
                >
                  <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${m.read ? 'bg-gray-600' : 'bg-accent'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{m.name || "Anonymous"}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{m.subject || "No subject"}</p>
                    <p className="text-[10px] text-gray-600 mt-0.5">{formatTimeAgo(m.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Profile Identity */}
      <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
        <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2.5">
            <User className="w-5 h-5 text-accent" strokeWidth={2} />
            Profile Identity
          </h2>
          <Link
            to="/admin/profile"
            className="text-xs font-semibold text-accent hover:text-accent-dim transition-colors"
          >
            Edit profile →
          </Link>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Full Name", value: info?.name || "—" },
            { label: "Title", value: info?.title || "—" },
            { label: "Email", value: info?.email || "—" },
            { label: "Bio Status", value: info?.bio ? "Active" : "Missing" },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/[0.02] rounded-lg border border-white/5 p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</dt>
              <dd className="text-sm font-semibold text-white mt-1.5 truncate">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Projects + Skills */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Featured projects */}
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2.5">
              <FolderKanban className="w-5 h-5 text-accent" strokeWidth={2} />
              Featured Projects
            </h2>
            <Link
              to="/admin/projects"
              className="text-xs font-semibold text-accent hover:text-accent-dim transition-colors"
            >
              All projects →
            </Link>
          </div>
          <ul className="space-y-2">
            {(projects || []).slice(0, 4).map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{p.title}</p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {p.technologies || "No stack listed"}
                  </p>
                </div>
              </li>
            ))}
            {(!projects || projects.length === 0) && (
              <p className="text-sm text-gray-500">No projects yet.</p>
            )}
          </ul>
        </div>

        {/* Skills */}
        <div className="rounded-xl bg-white/[0.03] backdrop-blur-sm border border-white/5 p-6 md:p-8 shadow-premium-sm">
          <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2.5">
              <Wrench className="w-5 h-5 text-accent" strokeWidth={2} />
              Technical Arsenal
            </h2>
            <Link
              to="/admin/skills"
              className="text-xs font-semibold text-accent hover:text-accent-dim transition-colors"
            >
              All skills →
            </Link>
          </div>
          <ul className="space-y-3">
            {(skills || []).slice(0, 5).map((s) => (
              <li key={s.id} className="p-3 rounded-lg bg-white/[0.02] border border-white/5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/5 p-1.5 flex items-center justify-center shrink-0">
                    {s.logo ? (
                      <img src={s.logo} alt="" className="w-full h-full object-contain opacity-70" />
                    ) : (
                      <span className="text-xs font-bold text-gray-400">{s.name?.charAt(0)}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{s.name}</p>
                    <p className="text-[10px] text-gray-500 capitalize">{s.category || "General"}</p>
                  </div>
                  <span className="text-xs font-semibold text-accent">{s.proficiency}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent to-accent/60 transition-all duration-500"
                    style={{ width: `${s.proficiency}%` }}
                  />
                </div>
              </li>
            ))}
            {(!skills || skills.length === 0) && (
              <p className="text-sm text-gray-500">No skills added yet.</p>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
