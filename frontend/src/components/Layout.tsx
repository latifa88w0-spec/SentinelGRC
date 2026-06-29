import { Bell, Bot, Building2, ClipboardCheck, FileBarChart, Gauge, LayoutDashboard, LogOut, Radar, Settings, ShieldCheck, Server } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { logout } from "../lib/api";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/assets", label: "Assets", icon: Server },
  { to: "/findings", label: "Findings", icon: ShieldCheck },
  { to: "/compliance", label: "Compliance", icon: ClipboardCheck },
  { to: "/scanner", label: "Scanner", icon: Radar },
  { to: "/reports", label: "Reports", icon: FileBarChart },
  { to: "/assistant", label: "AI Assistant", icon: Bot },
  { to: "/settings", label: "Settings", icon: Settings }
];

export function Layout({ user }: { user: any }) {
  const membership = user?.memberships?.[0];
  return (
    <div className="min-h-screen bg-field text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-line bg-white px-4 py-5 lg:block">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-bold">SentinelGRC</p>
            <p className="text-xs text-slate-500">AI Security Compliance</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100 hover:text-ink"}`}>
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="absolute bottom-5 left-4 right-4 rounded-lg border border-line p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="h-4 w-4 text-ocean" />
            {membership?.organization_name ?? "Demo Tenant"}
          </div>
          <p className="mt-1 text-xs text-slate-500">{membership?.role ?? "org_admin"}</p>
        </div>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-white/90 px-5 backdrop-blur">
          <div>
            <p className="text-sm text-slate-500">Cybersecurity Governance Workspace</p>
            <h1 className="text-lg font-bold">{membership?.organization_name ?? "Google"} Security Program</h1>
          </div>
          <div className="flex items-center gap-3">
            <button className="focus-ring rounded-lg border border-line p-2 text-slate-600" title="Notifications">
              <Bell className="h-5 w-5" />
            </button>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.full_name ?? "Ahmed Al-Qahtani"}</p>
              <p className="text-xs text-slate-500">{user?.email ?? "admin@sentinelgrc.com"}</p>
            </div>
            <button className="focus-ring rounded-lg border border-line p-2 text-slate-600" title="Logout" onClick={async () => { await logout(); location.reload(); }}>
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>
        <div className="p-5 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
