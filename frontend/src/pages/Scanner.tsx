import { CheckCircle2, Globe2, Lock, Network, Play, ServerCog } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Asset, Scan } from "../lib/types";

const checks = [
  { label: "Port Scan", icon: Network, status: "Active" },
  { label: "HTTP Headers", icon: Globe2, status: "Active" },
  { label: "Security Headers", icon: CheckCircle2, status: "Active" },
  { label: "SSL Analysis", icon: Lock, status: "Active" },
  { label: "DNS Analysis", icon: ServerCog, status: "Active" }
];

export function Scanner({ organizationId }: { organizationId: number }) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [scans, setScans] = useState<Scan[]>([]);
  const [assetId, setAssetId] = useState<number>(0);
  const [message, setMessage] = useState("");
  const [running, setRunning] = useState(false);

  async function load() {
    const [assetList, scanList] = await Promise.all([
      api<Asset[]>(`/assets?organization_id=${organizationId}`),
      api<Scan[]>(`/scans?organization_id=${organizationId}`)
    ]);
    setAssets(assetList);
    setScans(scanList);
    setAssetId((current) => current || assetList[0]?.id || 0);
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message || "Could not load scanner data."));
  }, [organizationId]);

  async function runScan() {
    if (!assetId) {
      setMessage("Select an asset first.");
      return;
    }
    setRunning(true);
    setMessage("Running scanner engine...");
    try {
      const scan = await api<Scan>(`/scans/assets/${assetId}`, { method: "POST" });
      setMessage(scan.summary || "Scan completed.");
      await load();
    } catch (err: any) {
      setMessage(err.message || "Scan failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="metric-label">Scanner Engine</p>
        <h2 className="mt-2 text-3xl font-bold">Assessment pipeline</h2>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <section className="panel p-6">
        <div className="grid gap-4 md:grid-cols-5">
          {checks.map((check) => (
            <div key={check.label} className="rounded-lg border border-line p-4">
              <check.icon className="h-6 w-6 text-ocean" />
              <p className="mt-4 font-semibold">{check.label}</p>
              <p className="mt-1 text-sm text-slate-500">{check.status}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <select value={assetId} onChange={(event) => setAssetId(Number(event.target.value))} className="focus-ring rounded-lg border border-line px-4 py-3">
            {assets.map((asset) => <option key={asset.id} value={asset.id}>{asset.hostname}</option>)}
          </select>
          <button disabled={running} onClick={runScan} className="focus-ring inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-3 font-semibold text-white disabled:opacity-60">
            <Play className="h-4 w-4" /> {running ? "Running" : "Run Scan"}
          </button>
        </div>
      </section>

      <section className="panel overflow-hidden">
        <div className="border-b border-line p-4">
          <h3 className="font-bold">Recent scans</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Started</th>
                <th className="px-4 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {scans.map((scan) => {
                const asset = assets.find((item) => item.id === scan.asset_id);
                return (
                  <tr key={scan.id}>
                    <td className="px-4 py-4 font-semibold">{asset?.hostname || `Asset #${scan.asset_id}`}</td>
                    <td className="px-4 py-4">{scan.status}</td>
                    <td className="px-4 py-4">{new Date(scan.started_at).toLocaleString()}</td>
                    <td className="px-4 py-4">{scan.summary || "N/A"}</td>
                  </tr>
                );
              })}
              {!scans.length && <tr><td className="px-4 py-8 text-center text-slate-500" colSpan={4}>No scans yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
