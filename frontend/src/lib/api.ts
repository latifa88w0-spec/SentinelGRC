const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export type LoginPayload = { email: string; password: string };
export type RegisterPayload = LoginPayload & {
  full_name: string;
  organization_name: string;
  country: string;
  sector: string;
};

export function getToken() {
  return localStorage.getItem("sentinel_session");
}

export function setToken(_token: string) {
  localStorage.setItem("sentinel_session", "1");
}

export function clearToken() {
  localStorage.removeItem("sentinel_session");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {})
    }
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export async function apiBlob(path: string, options: RequestInit = {}): Promise<Blob> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.headers ?? {})
    }
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.blob();
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    body: formData,
    credentials: "include"
  });
  if (!response.ok) {
    throw new Error(await response.text());
  }
  return response.json();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export async function login(payload: LoginPayload) {
  const result = await api<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  setToken(result.access_token);
  return result;
}

export async function register(payload: RegisterPayload) {
  const result = await api<{ access_token: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  setToken(result.access_token);
  return result;
}

export async function logout() {
  try {
    await api("/auth/logout", { method: "POST" });
  } finally {
    clearToken();
  }
}
