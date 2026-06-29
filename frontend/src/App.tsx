import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { api, clearToken, getToken } from "./lib/api";
import type { CurrentUser } from "./lib/types";
import { AIAssistant } from "./pages/AIAssistant";
import { Assets } from "./pages/Assets";
import { Compliance } from "./pages/Compliance";
import { Dashboard } from "./pages/Dashboard";
import { Findings } from "./pages/Findings";
import { Login } from "./pages/Login";
import { Reports } from "./pages/Reports";
import { Scanner } from "./pages/Scanner";
import { Settings } from "./pages/Settings";

export default function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getToken()));
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(Boolean(getToken()));
  const [bootError, setBootError] = useState("");

  useEffect(() => {
    if (authenticated && getToken()) {
      setLoading(true);
      api<CurrentUser>("/auth/me")
        .then((result) => {
          setUser(result);
          setBootError("");
        })
        .catch(() => {
          clearToken();
          setAuthenticated(false);
          setUser(null);
          setBootError("Backend is not reachable or your session expired. Start FastAPI and login again.");
        })
        .finally(() => setLoading(false));
    }
  }, [authenticated]);

  if (!authenticated) {
    return <Login error={bootError} onAuthenticated={() => setAuthenticated(true)} />;
  }

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-field text-sm font-semibold text-slate-600">Loading secure workspace...</div>;
  }

  const organizationId = user.memberships[0]?.organization_id;

  if (!organizationId) {
    return <div className="flex min-h-screen items-center justify-center bg-field text-sm font-semibold text-danger">Your user is not assigned to an organization.</div>;
  }

  return (
    <Routes>
      <Route element={<Layout user={user} />}>
        <Route index element={<Dashboard organizationId={organizationId} />} />
        <Route path="assets" element={<Assets organizationId={organizationId} />} />
        <Route path="findings" element={<Findings organizationId={organizationId} />} />
        <Route path="compliance" element={<Compliance organizationId={organizationId} />} />
        <Route path="scanner" element={<Scanner organizationId={organizationId} />} />
        <Route path="reports" element={<Reports organizationId={organizationId} />} />
        <Route path="assistant" element={<AIAssistant organizationId={organizationId} />} />
        <Route path="settings" element={<Settings user={user} organizationId={organizationId} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
