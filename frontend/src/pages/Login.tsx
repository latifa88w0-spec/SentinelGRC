import { useState } from "react";
import { LockKeyhole, Shield } from "lucide-react";
import { login, register } from "../lib/api";

export function Login({ error: initialError = "", onAuthenticated }: { error?: string; onAuthenticated: () => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState(initialError);
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    organization_name: "",
    country: "Saudi Arabia",
    sector: "Technology"
  });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "login") {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
      onAuthenticated();
    } catch {
      setError("Login failed. Make sure the backend is running and the email/password are correct.");
    }
  }

  return (
    <div className="min-h-screen bg-field">
      <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
        <section className="flex items-center px-8 py-12 lg:px-16">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-ink text-white">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold">SentinelGRC</p>
                <p className="text-sm text-slate-500">AI-powered governance, risk, and compliance</p>
              </div>
            </div>
            <h1 className="mt-12 max-w-2xl text-5xl font-bold leading-tight text-ink">Operate cybersecurity compliance like a commercial SaaS product.</h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Manage organizations, projects, assets, scans, findings, controls, evidence, risk scoring, executive reports, and AI remediation guidance from one workspace.
            </p>
            <div className="mt-10 grid max-w-2xl gap-4 sm:grid-cols-3">
              {["RBAC + JWT", "Scanner Engine", "Risk + Reports"].map((item) => (
                <div key={item} className="rounded-lg border border-line bg-white p-4 text-sm font-semibold shadow-soft">{item}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center bg-white px-6 py-10">
          <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-line p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <p className="metric-label">{mode === "login" ? "Secure Login" : "Create Tenant"}</p>
                <h2 className="mt-2 text-2xl font-bold">{mode === "login" ? "Welcome back" : "Register organization"}</h2>
              </div>
              <LockKeyhole className="h-6 w-6 text-ocean" />
            </div>
            <div className="mt-6 space-y-4">
              {mode === "register" && (
                <>
                  <input className="focus-ring w-full rounded-lg border border-line px-4 py-3" placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                  <input className="focus-ring w-full rounded-lg border border-line px-4 py-3" placeholder="Organization" value={form.organization_name} onChange={(e) => setForm({ ...form, organization_name: e.target.value })} />
                </>
              )}
              <input className="focus-ring w-full rounded-lg border border-line px-4 py-3" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="focus-ring w-full rounded-lg border border-line px-4 py-3" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            {error && <p className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</p>}
            <button className="focus-ring mt-6 w-full rounded-lg bg-ink px-4 py-3 font-semibold text-white">{mode === "login" ? "Login" : "Register"}</button>
            <button type="button" className="mt-4 w-full text-sm font-semibold text-ocean" onClick={() => setMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? "Create a new organization" : "Use existing account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
