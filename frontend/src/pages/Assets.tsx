import { Play, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SeverityBadge } from "../components/SeverityBadge";
import { api } from "../lib/api";
import type { Asset, Project, Scan } from "../lib/types";

const emptyAsset = {
  project_id: 0,
  type: "Server",
  ip_address: "",
  hostname: "",
  operating_system: "",
  owner: "",
  environment: "production",
  criticality: "medium",
  status: "active"
};

export function Assets({ organizationId }: { organizationId: number }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAsset);
  const [message, setMessage] = useState("");
  const [busyAssetId, setBusyAssetId] = useState<number | null>(null);

  async function load() {
    const [assetList, projectList] = await Promise.all([
      api<Asset[]>(`/assets?organization_id=${organizationId}`),
      api<Project[]>(`/projects?organization_id=${organizationId}`)
    ]);
    setAssets(assetList);
    setProjects(projectList);
    setForm((current) => ({ ...current, project_id: current.project_id || projectList[0]?.id || 0 }));
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message || "Could not load assets."));
  }, [organizationId]);

  const filtered = useMemo(() => {
    const term = query.toLowerCase();
    return assets.filter((asset) => [asset.hostname, asset.ip_address, asset.owner, asset.environment, asset.type].some((value) => String(value ?? "").toLowerCase().includes(term)));
  }, [assets, query]);

  async function createAsset(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    if (!form.project_id || !form.hostname.trim()) {
      setMessage("Project and hostname are required.");
      return;
    }
    await api<Asset>("/assets", {
      method: "POST",
      body: JSON.stringify({ ...form, ip_address: form.ip_address || null, operating_system: form.operating_system || null, owner: form.owner || null })
    });
    setShowForm(false);
    setForm({ ...emptyAsset, project_id: projects[0]?.id || 0 });
    setMessage("Asset created successfully.");
    await load();
  }

  async function runScan(assetId: number) {
    setBusyAssetId(assetId);
    setMessage("Running scan. This may take a few seconds...");
    try {
      const scan = await api<Scan>(`/scans/assets/${assetId}`, { method: "POST" });
      setMessage(scan.summary || "Scan completed.");
      await load();
    } catch (err: any) {
      setMessage(err.message || "Scan failed.");
    } finally {
      setBusyAssetId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="metric-label">Inventory</p>
          <h2 className="mt-2 text-3xl font-bold">Technical assets</h2>
        </div>
        <button onClick={() => setShowForm(true)} className="focus-ring inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" /> Add Asset
        </button>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <div className="panel overflow-hidden">
        <div className="flex items-center gap-3 border-b border-line p-4">
          <Search className="h-5 w-5 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="w-full outline-none" placeholder="Search by hostname, owner, environment, or IP" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Environment</th>
                <th className="px-4 py-3">Criticality</th>
                <th className="px-4 py-3">Last Scan</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((asset) => (
                <tr key={asset.id} className="bg-white">
                  <td className="px-4 py-4">
                    <p className="font-semibold">{asset.hostname}</p>
                    <p className="text-xs text-slate-500">{asset.type} - {asset.operating_system || "Unknown OS"}</p>
                  </td>
                  <td className="px-4 py-4 font-mono">{asset.ip_address || "N/A"}</td>
                  <td className="px-4 py-4">{asset.owner || "Unassigned"}</td>
                  <td className="px-4 py-4">{asset.environment}</td>
                  <td className="px-4 py-4"><SeverityBadge value={asset.criticality} /></td>
                  <td className="px-4 py-4">{asset.last_scan_at ? new Date(asset.last_scan_at).toLocaleString() : "Never"}</td>
                  <td className="px-4 py-4 text-right">
                    <button disabled={busyAssetId === asset.id} onClick={() => runScan(asset.id)} className="focus-ring inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 font-semibold disabled:opacity-60">
                      <Play className="h-4 w-4" /> {busyAssetId === asset.id ? "Scanning" : "Scan"}
                    </button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={7}>No assets found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/30 p-4">
          <form onSubmit={createAsset} className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Add technical asset</h3>
              <button type="button" onClick={() => setShowForm(false)} className="focus-ring rounded-lg border border-line p-2"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <select className="focus-ring rounded-lg border border-line px-4 py-3" value={form.project_id} onChange={(event) => setForm({ ...form, project_id: Number(event.target.value) })}>
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
              <select className="focus-ring rounded-lg border border-line px-4 py-3" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
                {["Server", "Windows", "Linux", "Firewall", "Router", "Database", "Cloud Resource", "API", "Application"].map((type) => <option key={type}>{type}</option>)}
              </select>
              <input required className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Hostname" value={form.hostname} onChange={(event) => setForm({ ...form, hostname: event.target.value })} />
              <input className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="IP address" value={form.ip_address} onChange={(event) => setForm({ ...form, ip_address: event.target.value })} />
              <input className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Operating system" value={form.operating_system} onChange={(event) => setForm({ ...form, operating_system: event.target.value })} />
              <input className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Owner" value={form.owner} onChange={(event) => setForm({ ...form, owner: event.target.value })} />
              <select className="focus-ring rounded-lg border border-line px-4 py-3" value={form.environment} onChange={(event) => setForm({ ...form, environment: event.target.value })}>
                {["production", "staging", "development", "corporate"].map((item) => <option key={item}>{item}</option>)}
              </select>
              <select className="focus-ring rounded-lg border border-line px-4 py-3" value={form.criticality} onChange={(event) => setForm({ ...form, criticality: event.target.value })}>
                {["critical", "high", "medium", "low"].map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <button className="focus-ring mt-6 rounded-lg bg-ink px-4 py-3 font-semibold text-white">Create Asset</button>
          </form>
        </div>
      )}
    </div>
  );
}
