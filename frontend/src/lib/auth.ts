const TOKEN_KEY = "access_token";
const USER_NAME_KEY = "user_name";

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setUserName(name: string) {
  localStorage.setItem(USER_NAME_KEY, name);
}

export function getUserName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(USER_NAME_KEY) || "Admin";
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_NAME_KEY);
}

export function isLoggedIn(): boolean {
  return !!getToken();
}

const IS_PLATFORM_ADMIN_KEY = "is_platform_admin";

export function setPlatformAdmin(value: boolean) {
  localStorage.setItem(IS_PLATFORM_ADMIN_KEY, value ? "1" : "0");
}

export function isPlatformAdmin(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(IS_PLATFORM_ADMIN_KEY) === "1";
}

const VIEW_ORG_KEY = "admin_view_org_id";
const VIEW_ORG_NAME_KEY = "admin_view_org_name";

export function startViewingOrg(orgId: string, orgName: string) {
  localStorage.setItem(VIEW_ORG_KEY, orgId);
  localStorage.setItem(VIEW_ORG_NAME_KEY, orgName);
}

export function stopViewingOrg() {
  localStorage.removeItem(VIEW_ORG_KEY);
  localStorage.removeItem(VIEW_ORG_NAME_KEY);
}

export function getViewingOrgId(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(VIEW_ORG_KEY);
}

export function getViewingOrgName(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(VIEW_ORG_NAME_KEY);
}

export function getTokenExpiry(): number | null {
  const token = getToken();
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp ? payload.exp * 1000 : null; // ms since epoch
  } catch {
    return null;
  }
}