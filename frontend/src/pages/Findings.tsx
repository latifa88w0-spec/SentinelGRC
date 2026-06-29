import { Filter, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SeverityBadge } from "../components/SeverityBadge";
import { api } from "../lib/api";
import type { Asset, Control, Finding, Member } from "../lib/types";

export function Findings({ organizationId }: { organizationId: number }) {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [controls, setControls] = useState<Control[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [severity, setSeverity] = useState("all");
  const [message, setMessage] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);

  async function load() {
    const [findingList, assetList, controlList, memberList] = await Promise.all([
      api<Finding[]>(`/findings?organization_id=${organizationId}`),
      api<Asset[]>(`/assets?organization_id=${organizationId}`),
      api<Control[]>(`/compliance/controls?organization_id=${organizationId}`),
      api<Member[]>(`/organizations/${organizationId}/members`)
    ]);
    setFindings(findingList);
    setAssets(assetList);
    setControls(controlList);
    setMembers(memberList);
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message || "Could not load findings."));
  }, [organizationId]);

  const filtered = useMemo(() => {
    if (severity === "all") return findings;
    return findings.filter((finding) => finding.severity === severity);
  }, [findings, severity]);

  async function updateFinding(finding: Finding, patch: Partial<Finding>) {
    setSavingId(finding.id);
    setMessage("");
    try {
      await api<Finding>(`/findings/${finding.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: patch.status ?? finding.status,
          assigned_user_id: patch.assigned_user_id ?? finding.assigned_user_id ?? null,
          control_id: patch.control_id ?? finding.control_id ?? null
        })
      });
      setMessage("Finding updated successfully.");
      await load();
    } catch (err: any) {
      setMessage(err.message || "Could not update finding.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="metric-label">Detection</p>
          <h2 className="mt-2 text-3xl font-bold">Security findings</h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2.5">
          <Filter className="h-4 w-4" />
          <select value={severity} onChange={(event) => setSeverity(event.target.value)} className="bg-transparent text-sm font-semibold outline-none">
            {["all", "critical", "high", "medium", "low"].map((item) => <option key={item} value={item}>{item.toUpperCase()}</option>)}
          </select>
        </div>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <div className="grid gap-4">
        {filtered.map((finding) => {
          const asset = assets.find((item) => item.id === finding.asset_id);
          return (
            <section key={finding.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-3">
                    <SeverityBadge value={finding.severity} />
                    <SeverityBadge value={finding.status} />
                  </div>
                  <h3 className="mt-4 text-xl font-bold">{finding.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">Asset: {asset?.hostname || `#${finding.asset_id}`} - Owner: {asset?.owner || "Unassigned"}</p>
                  <p className="mt-4 text-sm leading-6 text-slate-600">{finding.description}</p>
                  <p className="mt-3 text-sm font-semibold text-ink">{finding.recommendation}</p>
                </div>
                <div className="grid min-w-72 gap-3">
                  <select className="focus-ring rounded-lg border border-line px-3 py-2 text-sm" value={finding.status} onChange={(event) => updateFinding(finding, { status: event.target.value as Finding["status"] })}>
                    {["open", "in_progress", "accepted", "remediated"].map((status) => <option key={status} value={status}>{status.replace("_", " ")}</option>)}
                  </select>
                  <select className="focus-ring rounded-lg border border-line px-3 py-2 text-sm" value={finding.control_id ?? ""} onChange={(event) => updateFinding(finding, { control_id: event.target.value ? Number(event.target.value) : null })}>
                    <option value="">No mapped control</option>
                    {controls.map((control) => <option key={control.id} value={control.id}>{control.code} - {control.title}</option>)}
                  </select>
                  <select className="focus-ring rounded-lg border border-line px-3 py-2 text-sm" value={finding.assigned_user_id ?? ""} onChange={(event) => updateFinding(finding, { assigned_user_id: event.target.value ? Number(event.target.value) : null })}>
                    <option value="">Unassigned</option>
                    {members.map((member) => <option key={member.id} value={member.id}>{member.full_name}</option>)}
                  </select>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                    <Save className="h-3.5 w-3.5" /> {savingId === finding.id ? "Saving..." : "Changes save instantly"}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
        {!filtered.length && <div className="panel p-8 text-center text-sm text-slate-500">No findings match this filter.</div>}
      </div>
    </div>
  );
}
