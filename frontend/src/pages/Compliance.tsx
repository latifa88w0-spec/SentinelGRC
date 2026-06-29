import { FileUp, Plus, Save, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SeverityBadge } from "../components/SeverityBadge";
import { api, apiUpload } from "../lib/api";
import type { Control, Framework } from "../lib/types";

export function Compliance({ organizationId }: { organizationId: number }) {
  const [frameworks, setFrameworks] = useState<Framework[]>([]);
  const [controls, setControls] = useState<Control[]>([]);
  const [message, setMessage] = useState("");
  const [showFrameworkForm, setShowFrameworkForm] = useState(false);
  const [showControlForm, setShowControlForm] = useState(false);
  const [frameworkForm, setFrameworkForm] = useState({ name: "", version: "", description: "" });
  const [controlForm, setControlForm] = useState({ framework_id: 0, code: "", title: "", description: "", status: "not_assessed" });
  const [uploadingId, setUploadingId] = useState<number | null>(null);

  async function load() {
    const frameworkList = await api<Framework[]>(`/compliance/frameworks?organization_id=${organizationId}`);
    const controlList = await api<Control[]>(`/compliance/controls?organization_id=${organizationId}`);
    setFrameworks(frameworkList);
    setControls(controlList);
    setControlForm((current) => ({ ...current, framework_id: current.framework_id || frameworkList[0]?.id || 0 }));
  }

  useEffect(() => {
    load().catch((err) => setMessage(err.message || "Could not load compliance data."));
  }, [organizationId]);

  const frameworkById = useMemo(() => new Map(frameworks.map((framework) => [framework.id, framework])), [frameworks]);

  async function createFramework(event: React.FormEvent) {
    event.preventDefault();
    await api<Framework>("/compliance/frameworks", {
      method: "POST",
      body: JSON.stringify({ organization_id: organizationId, ...frameworkForm, version: frameworkForm.version || null, description: frameworkForm.description || null })
    });
    setShowFrameworkForm(false);
    setFrameworkForm({ name: "", version: "", description: "" });
    setMessage("Framework created successfully.");
    await load();
  }

  async function createControl(event: React.FormEvent) {
    event.preventDefault();
    await api<Control>("/compliance/controls", {
      method: "POST",
      body: JSON.stringify({ ...controlForm, description: controlForm.description || null })
    });
    setShowControlForm(false);
    setControlForm({ framework_id: frameworks[0]?.id || 0, code: "", title: "", description: "", status: "not_assessed" });
    setMessage("Control created successfully.");
    await load();
  }

  async function updateControl(control: Control, status: string) {
    await api<Control>(`/compliance/controls/${control.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    setMessage("Control status updated.");
    await load();
  }

  async function uploadEvidence(controlId: number, file?: File) {
    if (!file) return;
    setUploadingId(controlId);
    const formData = new FormData();
    formData.append("file", file);
    try {
      await apiUpload(`/compliance/controls/${controlId}/evidence`, formData);
      setMessage("Evidence uploaded successfully.");
    } catch (err: any) {
      setMessage(err.message || "Evidence upload failed.");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="metric-label">Frameworks</p>
          <h2 className="mt-2 text-3xl font-bold">Compliance controls</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => setShowControlForm(true)} className="focus-ring inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" /> Add Control
          </button>
          <button onClick={() => setShowFrameworkForm(true)} className="focus-ring inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white">
            <Plus className="h-4 w-4" /> Add Framework
          </button>
        </div>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <div className="grid gap-4 lg:grid-cols-2">
        {controls.map((control) => {
          const framework = frameworkById.get(control.framework_id);
          return (
            <section key={control.id} className="panel p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ocean">{framework?.name || "Framework"} - {control.code}</p>
                  <h3 className="mt-2 text-lg font-bold">{control.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{control.description || "No description provided."}</p>
                </div>
                <SeverityBadge value={control.status} />
              </div>
              <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-[1fr_auto]">
                <select className="focus-ring rounded-lg border border-line px-3 py-2 text-sm" value={control.status} onChange={(event) => updateControl(control, event.target.value)}>
                  {["not_assessed", "partial", "implemented", "monitored", "compliant"].map((status) => <option key={status}>{status}</option>)}
                </select>
                <label className="focus-ring inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold">
                  <FileUp className="h-4 w-4" /> {uploadingId === control.id ? "Uploading" : "Evidence"}
                  <input type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.xlsx,.docx" onChange={(event) => uploadEvidence(control.id, event.target.files?.[0])} />
                </label>
              </div>
            </section>
          );
        })}
        {!controls.length && <div className="panel p-8 text-center text-sm text-slate-500 lg:col-span-2">No controls found.</div>}
      </div>

      {showFrameworkForm && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/30 p-4">
          <form onSubmit={createFramework} className="w-full max-w-xl rounded-lg bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Add framework</h3>
              <button type="button" onClick={() => setShowFrameworkForm(false)} className="focus-ring rounded-lg border border-line p-2"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5 grid gap-4">
              <input required className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Framework name" value={frameworkForm.name} onChange={(event) => setFrameworkForm({ ...frameworkForm, name: event.target.value })} />
              <input className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Version" value={frameworkForm.version} onChange={(event) => setFrameworkForm({ ...frameworkForm, version: event.target.value })} />
              <textarea className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Description" value={frameworkForm.description} onChange={(event) => setFrameworkForm({ ...frameworkForm, description: event.target.value })} />
            </div>
            <button className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-3 font-semibold text-white"><Save className="h-4 w-4" /> Save Framework</button>
          </form>
        </div>
      )}

      {showControlForm && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/30 p-4">
          <form onSubmit={createControl} className="w-full max-w-2xl rounded-lg bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">Add control</h3>
              <button type="button" onClick={() => setShowControlForm(false)} className="focus-ring rounded-lg border border-line p-2"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <select className="focus-ring rounded-lg border border-line px-4 py-3" value={controlForm.framework_id} onChange={(event) => setControlForm({ ...controlForm, framework_id: Number(event.target.value) })}>
                {frameworks.map((framework) => <option key={framework.id} value={framework.id}>{framework.name}</option>)}
              </select>
              <input required className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Control code" value={controlForm.code} onChange={(event) => setControlForm({ ...controlForm, code: event.target.value })} />
              <input required className="focus-ring rounded-lg border border-line px-4 py-3 md:col-span-2" placeholder="Control title" value={controlForm.title} onChange={(event) => setControlForm({ ...controlForm, title: event.target.value })} />
              <textarea className="focus-ring rounded-lg border border-line px-4 py-3 md:col-span-2" placeholder="Description" value={controlForm.description} onChange={(event) => setControlForm({ ...controlForm, description: event.target.value })} />
            </div>
            <button className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-3 font-semibold text-white"><Save className="h-4 w-4" /> Save Control</button>
          </form>
        </div>
      )}
    </div>
  );
}
