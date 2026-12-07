import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy, where, writeBatch, deleteDoc, doc } from "firebase/firestore";
import { useFirestorePortfolio } from "../../context/FirestorePortfolioContext";
import { BarChart3, Users, Clock, Monitor, Trash2, X, CheckSquare, Square, ShieldAlert } from "lucide-react";

function formatDuration(seconds) {
  if (!seconds || seconds < 60) return `${Math.round(seconds || 0)}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ${Math.round(seconds % 60)}s`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ${mins % 60}m`;
}

function formatDate(timestamp) {
  if (!timestamp?.toDate) return "Unknown";
  return timestamp.toDate().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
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
  return formatDate(timestamp);
}

export default function AdminAnalytics() {
  const { db } = useFirestorePortfolio();
  const [loading, setLoading] = useState(true);
  const [allData, setAllData] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [totalViews, setTotalViews] = useState(0);
  const [avgDuration, setAvgDuration] = useState(0);
  const [timeRange, setTimeRange] = useState("7d");
  const [selectedVisitors, setSelectedVisitors] = useState(new Set());
  const [selectedVisitor, setSelectedVisitor] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [networkFilter, setNetworkFilter] = useState("all");

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    loadAnalytics();
  }, [db, timeRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    setSelectedVisitors(new Set());
    try {
      const days = timeRange === "24h" ? 1 : timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 365;
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

      const q = query(
        collection(db, "analytics"),
        where("timestamp", ">=", since),
        orderBy("timestamp", "desc")
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data(), ref: d.ref }));

      setAllData(data);

      const sessions = {};
      data.forEach(item => {
        if (!sessions[item.sessionId]) {
          sessions[item.sessionId] = {
            sessionId: item.sessionId,
            firstSeen: item.timestamp,
            lastSeen: item.timestamp,
            device: item.device,
            location: item.location,
            pages: [],
            totalDuration: 0,
            dataIds: [],
          };
        }
        if (item.timestamp > sessions[item.sessionId].lastSeen) {
          sessions[item.sessionId].lastSeen = item.timestamp;
        }
        sessions[item.sessionId].dataIds.push(item.id);
        if (item.page) {
          const existingPage = sessions[item.sessionId].pages.find(p => p.page === item.page);
          if (existingPage) {
            if (item.type === "page_duration") {
              existingPage.duration += item.durationSeconds || 0;
              existingPage.views++;
            }
          } else {
            sessions[item.sessionId].pages.push({
              page: item.page,
              duration: item.type === "page_duration" ? (item.durationSeconds || 0) : 0,
              views: item.type === "pageview" ? 1 : 0,
            });
          }
        }
        if (item.type === "page_duration") {
          sessions[item.sessionId].totalDuration += item.durationSeconds || 0;
        }
      });

      const visitorList = Object.values(sessions).map(v => ({
        ...v,
        pageCount: v.pages.filter(p => p.views > 0).length,
        totalDuration: v.totalDuration,
      })).sort((a, b) => (b.lastSeen?.toMillis?.() || 0) - (a.lastSeen?.toMillis?.() || 0));

      const totalPageViews = data.filter(x => x.type === "pageview").length;
      const durations = data.filter(x => x.type === "page_duration");
      const totalDur = durations.reduce((acc, x) => acc + (x.durationSeconds || 0), 0);
      const avgDur = durations.length > 0 ? totalDur / durations.length : 0;

      setVisitors(visitorList);
      setTotalViews(totalPageViews);
      setAvgDuration(avgDur);
    } catch (err) {
      console.error("Analytics load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVisitor = async (visitor) => {
    if (!db) return;
    setDeleting(true);
    try {
      const batch = writeBatch(db);
      const visitorData = allData.filter(d => d.sessionId === visitor.sessionId);
      visitorData.forEach(d => batch.delete(d.ref));
      await batch.commit();
      loadAnalytics();
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (!db || selectedVisitors.size === 0) return;
    setDeleting(true);
    try {
      const batch = writeBatch(db);
      const toDelete = allData.filter(d => selectedVisitors.has(d.sessionId));
      toDelete.forEach(d => batch.delete(d.ref));
      await batch.commit();
      setSelectedVisitors(new Set());
      loadAnalytics();
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedVisitors.size === visitors.length) {
      setSelectedVisitors(new Set());
    } else {
      setSelectedVisitors(new Set(visitors.map(v => v.sessionId)));
    }
  };

  const toggleSelect = (sessionId) => {
    const newSelected = new Set(selectedVisitors);
    if (newSelected.has(sessionId)) {
      newSelected.delete(sessionId);
    } else {
      newSelected.add(sessionId);
    }
    setSelectedVisitors(newSelected);
  };

  const filteredVisitors = visitors.filter((visitor) => {
    if (networkFilter === "vpn") return visitor.location?.isVpnLike;
    if (networkFilter === "direct") return !visitor.location?.isVpnLike;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
      </div>
    );
  }

  if (!db) {
    return (
      <div className="text-center py-12">
        <p className="text-fg-subtle">Firebase not configured</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-6 border-b border-fg/10 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-fg">Visitor Log Intel</h1>
          <p className="text-fg-subtle text-sm mt-1">Metrics and surveillance data</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg bg-fg/5 border border-fg/10 p-1">
          {["24h", "7d", "30d"].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-all ${timeRange === range
                ? "bg-accent text-on-accent"
                : "text-fg-muted hover:text-fg"
                }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {selectedVisitors.size > 0 && (
        <div className="flex items-center gap-4 px-6 py-4 rounded-lg bg-accent/5 border border-accent/10">
          <span className="text-sm font-medium text-fg">
            {selectedVisitors.size} Targets Selected
          </span>
          <button
            onClick={handleDeleteSelected}
            disabled={deleting}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-all disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            Purge Cluster
          </button>
          <button
            onClick={() => setSelectedVisitors(new Set())}
            className="text-sm text-fg-muted hover:text-fg underline"
          >
            Abort selection
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 shadow-premium-sm">
          <div className="flex items-center gap-5">
            <div className="p-3 rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-400">
              <Users className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-medium text-fg-muted">Unique Assets</p>
              <p className="text-3xl font-bold text-fg">{visitors.length}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 shadow-premium-sm">
          <div className="flex items-center gap-5">
            <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
              <BarChart3 className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-medium text-fg-muted">Aggregate Hits</p>
              <p className="text-3xl font-bold text-fg">{totalViews}</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 p-6 shadow-premium-sm">
          <div className="flex items-center gap-5">
            <div className="p-3 rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-400">
              <Clock className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-medium text-fg-muted">Mean Exposure</p>
              <p className="text-3xl font-bold text-fg">{formatDuration(avgDuration)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-fg/[0.03] backdrop-blur-sm border border-fg/5 shadow-premium-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-fg/10 flex items-center justify-between">
          <h2 className="text-sm font-bold text-fg">Active surveillance log</h2>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-fg/10 bg-fg/5 p-1">
              {[
                ["all", "All"],
                ["vpn", "VPN-like"],
                ["direct", "Direct"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setNetworkFilter(value)}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-medium transition ${networkFilter === value ? "bg-accent text-on-accent" : "text-fg-muted hover:text-fg"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="hidden text-xs text-fg-subtle sm:inline">Showing {Math.min(filteredVisitors.length, 50)} of {filteredVisitors.length}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-fg/[0.02] border-b border-fg/5">
                <th className="py-5 px-8 w-10">
                  <button onClick={toggleSelectAll} className="p-1 rounded border border-fg/10 text-fg hover:bg-fg/5 transition-all">
                    {selectedVisitors.size === visitors.length && visitors.length > 0 ? (
                      <CheckSquare className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <Square className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>
                </th>
                <th className="py-5 px-4 text-xs font-medium text-fg-subtle">Timestamp</th>
                <th className="py-5 px-4 text-xs font-medium text-fg-subtle">Hardware Class</th>
                <th className="py-5 px-4 text-xs font-medium text-fg-subtle">Coordinates</th>
                <th className="py-5 px-4 text-xs font-medium text-fg-subtle">Page Depth</th>
                <th className="py-5 px-4 text-xs font-medium text-fg-subtle">Duration</th>
                <th className="py-5 px-8 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-fg/5">
              {visitors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-24 text-center">
                    <p className="text-fg-subtle text-sm">Zero activity signatures detected in current timeframe.</p>
                  </td>
                </tr>
              ) : (
                filteredVisitors.slice(0, 50).map((visitor) => (
                  <tr
                    key={visitor.sessionId}
                    className="group hover:bg-fg/[0.02] transition-colors"
                  >
                    <td className="py-4 px-8">
                      <button
                        onClick={() => toggleSelect(visitor.sessionId)}
                        className="p-1 rounded border border-fg/10 text-fg hover:bg-fg/5 transition-all"
                      >
                        {selectedVisitors.has(visitor.sessionId) ? (
                          <div className="bg-fg rounded p-0.5"><CheckSquare className="w-3.5 h-3.5 text-canvas" strokeWidth={1.5} /></div>
                        ) : (
                          <Square className="w-4 h-4" strokeWidth={1.5} />
                        )}
                      </button>
                    </td>
                    <td
                      className="py-4 px-4 whitespace-nowrap text-sm font-medium text-fg-soft group-hover:text-fg cursor-pointer"
                      onClick={() => setSelectedVisitor(visitor)}
                    >
                      {formatTimeAgo(visitor.lastSeen)}
                    </td>
                    <td
                      className="py-4 px-4 cursor-pointer"
                      onClick={() => setSelectedVisitor(visitor)}
                    >
                      <div className="flex items-center gap-4">
                        <Monitor className="w-4 h-4 text-fg/10 group-hover:text-fg/30 transition-colors" strokeWidth={1.5} />
                        <span className="text-xs text-fg-muted group-hover:text-fg-soft">
                          {visitor.device?.browser} &middot; {visitor.device?.os}
                          {visitor.device?.isMobile && <span className="bg-fg/10 text-fg-soft px-2 py-0.5 text-[10px] ml-3 rounded font-medium">MOBILE</span>}
                        </span>
                      </div>
                    </td>
                    <td
                      className="py-4 px-4 text-xs text-fg-muted group-hover:text-fg-soft cursor-pointer"
                      onClick={() => setSelectedVisitor(visitor)}
                    >
                      {visitor.location?.city ? `${visitor.location.city}, ` : ""}<span className="text-fg-soft">{visitor.location?.country || "UNKNOWN"}</span>
                      {visitor.location?.isVpnLike && <span className="ml-2 inline-flex items-center gap-1 rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] text-amber-300"><ShieldAlert className="h-3 w-3" /> VPN-like</span>}
                    </td>
                    <td
                      className="py-4 px-4 cursor-pointer"
                      onClick={() => setSelectedVisitor(visitor)}
                    >
                      <span className="text-xs font-medium text-fg underline decoration-white/10 underline-offset-4 group-hover:decoration-white/30 transition-all">{visitor.pageCount} Targets</span>
                    </td>
                    <td
                      className="py-4 px-4 text-sm font-medium text-fg group-hover:text-accent transition-colors cursor-pointer"
                      onClick={() => setSelectedVisitor(visitor)}
                    >
                      {formatDuration(visitor.totalDuration)}
                    </td>
                    <td className="py-4 px-8 text-right">
                      <button
                        onClick={() => handleDeleteVisitor(visitor)}
                        disabled={deleting}
                        className="p-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                        title="Purge record"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedVisitor && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-scrim/80 backdrop-blur-[3px] p-4">
          <div className="rounded-xl bg-surface border border-fg/10 max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-premium-lg">
            <div className="flex items-center justify-between p-8 border-b border-fg/10 sticky top-0 z-10 bg-surface">
              <div>
                <h3 className="text-2xl font-bold text-fg">Record Inspection</h3>
                <p className="text-xs text-fg-subtle mt-2">
                  Cluster ID: <span className="text-fg-muted">{selectedVisitor.sessionId}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedVisitor(null)}
                className="p-3 rounded-lg border border-fg/10 text-fg-soft hover:bg-fg/5 transition-all"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-8 border-b border-fg/10 bg-fg/[0.01] flex flex-wrap items-center gap-10 overflow-x-auto">
              <div className="shrink-0 space-y-2">
                <p className="text-xs font-medium text-fg-subtle">Hardware Architecture</p>
                <p className="text-sm font-semibold text-fg">
                  {selectedVisitor.device?.browser} / {selectedVisitor.device?.os}
                  {selectedVisitor.device?.isMobile && <span className="text-accent ml-2">&middot; MOBILE_ACTIVE</span>}
                </p>
              </div>
              <div className="shrink-0 space-y-2 border-l border-fg/10 pl-10">
                <p className="text-xs font-medium text-fg-subtle">Total Exposure</p>
                <p className="text-sm font-semibold text-fg">{formatDuration(selectedVisitor.totalDuration)}</p>
              </div>
              <div className="shrink-0 space-y-2 border-l border-fg/10 pl-10">
                <p className="text-xs font-medium text-fg-subtle">Physical Coordinates</p>
                <p className="text-sm font-semibold text-fg">
                  {selectedVisitor.location?.city ? `${selectedVisitor.location.city}, ` : ""}
                  {selectedVisitor.location?.country || "UNKNOWN_ORIGIN"}
                </p>
              </div>
              <div className="shrink-0 space-y-2 border-l border-fg/10 pl-10">
                <p className="text-xs font-medium text-fg-subtle">Network ID</p>
                <p className="text-sm font-semibold text-fg">{selectedVisitor.location?.ip || "MASKED"}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10 scrollbar-custom bg-fg/[0.01]">
              <div className="border-l-2 border-accent pl-6">
                <h4 className="text-base font-bold text-fg mb-6 underline decoration-white/10 underline-offset-8">Sequence of Operations</h4>
                <div className="grid gap-6">
                  {selectedVisitor.pages.filter(p => p.views > 0).map((page, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-6 rounded-lg bg-fg/[0.02] border border-fg/5 transition-all"
                    >
                      <div>
                        <p className="text-fg font-semibold text-sm">{page.page}</p>
                        <p className="text-xs text-fg-subtle mt-2">
                          Hits: {page.views} &middot; Latency: {formatDuration(page.duration)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-fg font-bold text-base">{formatDuration(page.duration)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>

  );
}
