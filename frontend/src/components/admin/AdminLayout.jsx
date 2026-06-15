import React, { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  User,
  FolderKanban,
  BookText,
  Wrench,
  Mail,
  BookOpenText,
  BriefcaseBusiness,
  MessageCircle,
  LogOut,
  ExternalLink,
  Menu,
  X,
  BarChart3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profile", icon: User },
  { to: "/admin/about", label: "About page", icon: BookOpenText },
  { to: "/admin/experience", label: "Work & Experience", icon: BriefcaseBusiness },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/blogs", label: "Blogs", icon: BookText },
  { to: "/admin/skills", label: "Skills", icon: Wrench },
  { to: "/admin/testimonials", label: "Testimonials", icon: MessageCircle },
  { to: "/admin/messages", label: "Messages", icon: Mail },
];

const quickActionItems = [
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3, end: true },
];

export default function AdminLayout({ onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();
  const activeItem =
    [...menuItems, ...quickActionItems].find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || menuItems[0];

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      isActive
        ? "bg-accent/10 text-accent border-l-2 border-accent"
        : "text-gray-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
    } ${sidebarCollapsed ? "justify-center px-0 border-l-0" : ""}`;

  return (
    <div className="flex h-screen w-full bg-[#0a0a0a] text-white overflow-hidden">
      {/* Subtle grid bg */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '48px 48px'
        }}
      />

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-black/60 backdrop-blur-xl border-r border-white/5 transition-all duration-300 lg:static lg:translate-x-0 ${
          sidebarCollapsed ? "w-20" : "w-64"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className={`p-5 border-b border-white/5 ${sidebarCollapsed ? "flex justify-center" : ""}`}>
          <NavLink
            to="/admin"
            className="inline-flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white text-sm font-black shrink-0">
              CP
            </span>
            {!sidebarCollapsed && (
              <div>
                <span className="text-sm font-bold tracking-tight">ADMIN</span>
                <p className="text-[10px] font-medium text-gray-500 -mt-0.5">Meke V1</p>
              </div>
            )}
          </NavLink>
        </div>

        <nav className="flex-1 p-3 space-y-6 overflow-y-auto custom-scrollbar">
          <div>
            {!sidebarCollapsed && (
              <p className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
                Navigation
              </p>
            )}
            <div className="space-y-0.5">
              {menuItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                  title={sidebarCollapsed ? label : ""}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  {!sidebarCollapsed && label}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            {!sidebarCollapsed && (
              <p className="px-4 mb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-500">
                Quick actions
              </p>
            )}
            <div className="space-y-0.5">
              {quickActionItems.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={linkClass}
                  onClick={() => setMobileOpen(false)}
                  title={sidebarCollapsed ? label : ""}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                  {!sidebarCollapsed && label}
                </NavLink>
              ))}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-gray-400 hover:text-white hover:bg-white/5 transition-all border-l-2 border-transparent ${sidebarCollapsed ? "justify-center px-0 border-l-0" : ""}`}
                title={sidebarCollapsed ? "View site" : ""}
              >
                <ExternalLink className="w-4 h-4 shrink-0" strokeWidth={2} />
                {!sidebarCollapsed && "View site"}
              </a>
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-white/5">
          <button
            type="button"
            onClick={onLogout}
            className={`flex w-full items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all ${sidebarCollapsed ? "justify-center px-0" : ""}`}
            title={sidebarCollapsed ? "Logout" : ""}
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={2} />
            {!sidebarCollapsed && "Logout"}
          </button>
        </div>
      </aside>

      <div className="relative z-10 flex flex-1 flex-col min-w-0 overflow-hidden transition-all duration-300">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/5 bg-black/30 backdrop-blur-md px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X className="w-5 h-5" strokeWidth={2} /> : <Menu className="w-5 h-5" strokeWidth={2} />}
            </button>
            <button
              type="button"
              className="hidden lg:flex p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              {sidebarCollapsed ? <ChevronRight className="w-5 h-5" strokeWidth={2} /> : <ChevronLeft className="w-5 h-5" strokeWidth={2} />}
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
                {activeItem.label === "Dashboard" ? "Overview" : "Management"}
              </p>
              <h1 className="text-base font-bold text-white tracking-tight">
                {activeItem.label}
              </h1>
            </div>
          </div>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-dim transition-all shadow-premium-accent"
          >
            <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
            View site
          </a>
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-8 relative scrollbar-custom">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
