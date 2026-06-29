import { Bot, Sparkles } from "lucide-react";
import { useState } from "react";
import { api } from "../lib/api";

const modes = [
  { label: "Explain Finding", value: "explain_finding" },
  { label: "Remediation Plan", value: "remediation" },
  { label: "Summarize Report", value: "report_summary" },
  { label: "Explain Control", value: "explain_control" }
];

export function AIAssistant({ organizationId }: { organizationId: number }) {
  const [prompt, setPrompt] = useState("Explain the critical database scan evidence gap and suggest a remediation plan.");
  const [answer, setAnswer] = useState("Ask the assistant to analyze a finding, summarize a report, explain a control, or propose remediation.");
  const [busy, setBusy] = useState("");

  async function ask(mode: string) {
    setBusy(mode);
    try {
      const result = await api<{ answer: string }>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({ organization_id: organizationId, mode, prompt })
      });
      setAnswer(result.answer);
    } catch (err: any) {
      setAnswer(err.message || "AI assistant failed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="metric-label">AI Assistant</p>
        <h2 className="mt-2 text-3xl font-bold">Remediation intelligence</h2>
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section className="panel p-6">
          <Bot className="h-8 w-8 text-ocean" />
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="focus-ring mt-5 h-44 w-full resize-none rounded-lg border border-line p-4" />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {modes.map((mode) => (
              <button key={mode.value} disabled={busy === mode.value} className="focus-ring rounded-lg border border-line px-4 py-3 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60" onClick={() => ask(mode.value)}>
                {busy === mode.value ? "Analyzing..." : mode.label}
              </button>
            ))}
          </div>
        </section>
        <section className="panel p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber" />
            <h3 className="text-lg font-bold">AI response</h3>
          </div>
          <pre className="mt-5 whitespace-pre-wrap rounded-lg bg-slate-950 p-5 text-sm leading-7 text-slate-100">{answer}</pre>
        </section>
      </div>
    </div>
  );
}
