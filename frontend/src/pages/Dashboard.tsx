import { Activity, Building2, ClipboardCheck, FolderKanban, Radar, Server, ShieldAlert, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatCard } from "../components/StatCard";
import { api } from "../lib/api";
import type { DashboardData } from "../lib/types";

const severityColors: Record<string, string> = { critical: "#b91c1c", high: "#ea580c", medium: "#b45309", low: "#0f766e" };

export function Dashboard({ organizationId }: { organizationId: number }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<DashboardData>(`/dashboard?organization_id=${organizationId}`)
      .then(setData)
      .catch((err) => setError(err.message || "Could not load dashboard."));
  }, [organizationId]);

  if (error) {
    return <div className="panel p-6 text-sm font-semibold text-danger">{error}</div>;
  }

  if (!data) {
    return <div className="panel p-6 text-sm font-semibold text-slate-600">Loading dashboard metrics...</div>;
  }

  const severity = Object.entries(data.severity_breakdown).map(([name, value]) => ({ name, value }));
  const lastScan = data.last_scan ? new Date(data.last_scan).toLocaleString() : "No scans yet";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="metric-label">Command Center</p>
          <h2 className="mt-2 text-3xl font-bold">Security posture dashboard</h2>
        </div>
        <div className="rounded-lg border border-line bg-white px-4 py-3 text-sm shadow-soft">
          Last scan: <span className="font-semibold">{lastScan}</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Organizations" value={data.organizations} hint="Tenant workspaces" icon={Building2} tone="bg-slate-100 text-slate-700" />
        <StatCard label="Projects" value={data.projects} hint="Cloud, office, app scopes" icon={FolderKanban} tone="bg-blue-100 text-blue-700" />
        <StatCard label="Assets" value={data.assets} hint="Servers, APIs, DBs, networks" icon={Server} tone="bg-emerald-100 text-emerald-700" />
        <StatCard label="Findings" value={data.findings} hint="Open security issues" icon={ShieldAlert} tone="bg-red-100 text-red-700" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Risk Engine</p>
              <h3 className="mt-2 text-xl font-bold">Risk Score</h3>
            </div>
            <TrendingUp className="h-5 w-5 text-danger" />
          </div>
          <div className="mt-8 flex items-end gap-3">
            <span className="text-6xl font-bold text-danger">{data.risk_score}</span>
            <span className="pb-2 text-xl font-semibold text-slate-500">/ 100</span>
          </div>
          <div className="mt-6 h-3 rounded-full bg-slate-100">
            <div className="h-3 rounded-full bg-danger" style={{ width: `${data.risk_score}%` }} />
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">Weighted by finding severity, asset criticality, and compliance gap. Critical assets with open severe issues move first.</p>
        </section>

        <section className="panel p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="metric-label">Compliance</p>
              <h3 className="mt-2 text-xl font-bold">{data.compliance_percentage}% overall coverage</h3>
            </div>
            <ClipboardCheck className="h-5 w-5 text-ocean" />
          </div>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.compliance_by_framework}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]} fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-6">
          <div className="flex items-center gap-2">
            <Radar className="h-5 w-5 text-signal" />
            <h3 className="text-lg font-bold">Findings by severity</h3>
          </div>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severity} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
                  {severity.map((entry) => <Cell key={entry.name} fill={severityColors[entry.name]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-ocean" />
            <h3 className="text-lg font-bold">Recent activity</h3>
          </div>
          <div className="mt-5 divide-y divide-line">
            {data.recent_activity.map((item, index) => (
              <div key={index} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-semibold">{item.actor}</p>
                  <p className="text-sm text-slate-500">{item.action} - {item.entity_type}</p>
                </div>
                <p className="text-sm text-slate-500">{new Date(item.created_at).toLocaleTimeString()}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
