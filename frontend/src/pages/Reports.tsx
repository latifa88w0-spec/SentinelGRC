import { Download, FileBarChart, FileSpreadsheet, Presentation } from "lucide-react";
import { useState } from "react";
import { apiBlob, downloadBlob } from "../lib/api";

const reports = [
  { key: "pdf", title: "PDF Report", filename: "sentinel-grc-technical-report.pdf", description: "Detailed technical report with findings, controls, and recommendations.", icon: FileBarChart },
  { key: "excel", title: "Excel Report", filename: "sentinel-grc-findings.xlsx", description: "Operational workbook for remediation tracking and evidence review.", icon: FileSpreadsheet },
  { key: "executive", title: "Executive Report", filename: "sentinel-grc-executive-report.pdf", description: "Board-ready summary focused on risk, compliance, and business impact.", icon: Presentation }
];

export function Reports({ organizationId }: { organizationId: number }) {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  async function generate(report: (typeof reports)[number]) {
    setBusy(report.key);
    setMessage("");
    try {
      const blob = await apiBlob(`/reports/${report.key}?organization_id=${organizationId}`, { method: "POST" });
      downloadBlob(blob, report.filename);
      setMessage(`${report.title} generated and downloaded.`);
    } catch (err: any) {
      setMessage(err.message || "Report generation failed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="metric-label">Outputs</p>
        <h2 className="mt-2 text-3xl font-bold">Reports</h2>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <div className="grid gap-4 lg:grid-cols-3">
        {reports.map((report) => (
          <section key={report.title} className="panel p-6">
            <report.icon className="h-8 w-8 text-ocean" />
            <h3 className="mt-5 text-xl font-bold">{report.title}</h3>
            <p className="mt-3 min-h-16 text-sm leading-6 text-slate-600">{report.description}</p>
            <button disabled={busy === report.key} onClick={() => generate(report)} className="focus-ring mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              <Download className="h-4 w-4" /> {busy === report.key ? "Generating" : "Generate"}
            </button>
          </section>
        ))}
      </div>
    </div>
  );
}
