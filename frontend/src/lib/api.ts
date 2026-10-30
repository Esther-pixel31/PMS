import { clearSession, getViewingOrgId, setSessionExpiry } from "@/lib/auth";

const API_BASE_URL =
  typeof window === "undefined"
    ? process.env.API_URL_INTERNAL || "http://backend:8000/api/v1"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const LOGIN_PATHS = ["/auth/login", "/auth/register", "/auth/google", "/auth/verify-otp", "/auth/verify-totp", "/auth/resend-otp"];

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

// For raw fetch calls (file downloads): sends the login cookie and the admin view-org header.
export function authFetch(path: string, options?: RequestInit): Promise<Response> {
  const viewOrgId = getViewingOrgId();
  return fetch(apiUrl(path), {
    credentials: "include",
    ...options,
    headers: {
      ...(viewOrgId ? { "X-View-Org-Id": viewOrgId } : {}),
      ...options?.headers,
    },
  });
}

export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await authFetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });

  // A 401 from a login step means wrong credentials, not an expired session.
  if (res.status === 401 && !LOGIN_PATHS.some((p) => path.startsWith(p))) {
    clearSession();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.detail || `Request failed: ${res.status}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

export async function refreshToken(): Promise<boolean> {
  try {
    const res = await fetch(apiUrl("/auth/refresh"), { method: "POST", credentials: "include" });
    if (!res.ok) return false;
    const data: { expires_at: number } = await res.json();
    setSessionExpiry(data.expires_at);
    return true;
  } catch {
    return false;
  }
}

// The cookie is HttpOnly, so the server has to clear it.
export async function logout(): Promise<void> {
  try {
    await fetch(apiUrl("/auth/logout"), { method: "POST", credentials: "include" });
  } catch {
    // Still clear local state even if the request fails.
  }
  clearSession();
}