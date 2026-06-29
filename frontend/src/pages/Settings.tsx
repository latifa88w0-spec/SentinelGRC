import { KeyRound, Save, SlidersHorizontal, UserCog } from "lucide-react";
import { useState } from "react";
import { api } from "../lib/api";
import type { CurrentUser } from "../lib/types";

export function Settings({ user, organizationId }: { user: CurrentUser; organizationId: number }) {
  const [fullName, setFullName] = useState(user.full_name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [keyName, setKeyName] = useState("Scanner Integration");
  const [apiKey, setApiKey] = useState("");
  const [message, setMessage] = useState("");

  async function saveProfile() {
    try {
      await api(`/settings/profile?full_name=${encodeURIComponent(fullName)}`, { method: "PATCH" });
      setMessage("Profile updated. Refresh to see the new name in the header.");
    } catch (err: any) {
      setMessage(err.message || "Could not update profile.");
    }
  }

  async function changePassword() {
    if (password.length < 12) {
      setMessage("Password must be at least 12 characters and include upper case, lower case, and digits.");
      return;
    }
    try {
      await api<{ status: string }>("/settings/password", {
        method: "PATCH",
        body: JSON.stringify({ current_password: currentPassword, new_password: password })
      });
      setCurrentPassword("");
      setPassword("");
      setMessage("Password changed successfully.");
    } catch {
      setMessage("Current password is not correct or the new password does not meet the policy.");
    }
  }

  async function createKey() {
    try {
      const result = await api<{ name: string; key: string; prefix: string }>(`/settings/api-keys?organization_id=${organizationId}&name=${encodeURIComponent(keyName)}`, { method: "POST" });
      setApiKey(result.key);
      setMessage("API key created. Copy it now; it will not be shown again.");
    } catch (err: any) {
      setMessage(err.message || "Could not create API key.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="metric-label">Administration</p>
        <h2 className="mt-2 text-3xl font-bold">Settings</h2>
      </div>

      {message && <div className="panel p-4 text-sm font-semibold text-slate-700">{message}</div>}

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel p-6">
          <div className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-ocean" />
            <h3 className="text-lg font-bold">Profile</h3>
          </div>
          <div className="mt-5 grid gap-4">
            <input className="focus-ring rounded-lg border border-line px-4 py-3" value={fullName} onChange={(event) => setFullName(event.target.value)} />
            <input className="focus-ring rounded-lg border border-line px-4 py-3 bg-slate-50" value={user.email} readOnly />
            <button onClick={saveProfile} className="focus-ring inline-flex w-fit items-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white">
              <Save className="h-4 w-4" /> Save Profile
            </button>
          </div>
        </section>

        <section className="panel p-6">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-ocean" />
            <h3 className="text-lg font-bold">Password</h3>
          </div>
          <div className="mt-5 grid gap-4">
            <input type="password" className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="Current password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
            <input type="password" className="focus-ring rounded-lg border border-line px-4 py-3" placeholder="New password" value={password} onChange={(event) => setPassword(event.target.value)} />
            <button onClick={changePassword} className="focus-ring w-fit rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">Change Password</button>
          </div>
        </section>

        <section className="panel p-6 xl:col-span-2">
          <div className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-ocean" />
            <h3 className="text-lg font-bold">API Keys</h3>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto]">
            <input className="focus-ring rounded-lg border border-line px-4 py-3" value={keyName} onChange={(event) => setKeyName(event.target.value)} />
            <button onClick={createKey} className="focus-ring rounded-lg bg-ink px-4 py-3 font-semibold text-white">Create Key</button>
          </div>
          {apiKey && (
            <div className="mt-4 rounded-lg border border-line bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">New API Key</p>
              <p className="mt-2 break-all font-mono text-sm">{apiKey}</p>
            </div>
          )}
        </section>

        <section className="panel p-6 xl:col-span-2">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-5 w-5 text-ocean" />
            <h3 className="text-lg font-bold">System preferences</h3>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {["Compliance drop alert", "Auto assign critical findings", "Executive report schedule"].map((item) => (
              <label key={item} className="flex items-center justify-between rounded-lg border border-line p-4 text-sm font-semibold">
                {item}
                <input type="checkbox" defaultChecked className="h-5 w-5 accent-ocean" />
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
