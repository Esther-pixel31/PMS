// The login token lives in an HttpOnly cookie that JavaScript can't read. We only keep its
// expiry time here, to know whether we're logged in and when to warn about the session ending.
const SESSION_EXPIRY_KEY = "session_expires_at";
const LEGACY_TOKEN_KEY = "access_token";
const USER_NAME_KEY = "user_name";

export function setSessionExpiry(expiresAtSeconds: number) {
  localStorage.setItem(SESSION_EXPIRY_KEY, String(expiresAtSeconds * 1000));
  localStorage.removeItem(LEGACY_TOKEN_KEY);
}

export function setUserName(name: string) {
  localStorage.setItem(USER_NAME_KEY, name);
}

export function getUserName(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(USER_NAME_KEY) || "Admin";
}

export function clearSession() {
  localStorage.removeItem(SESSION_EXPIRY_KEY);
  localStorage.removeItem(LEGACY_TOKEN_KEY);
  localStorage.removeItem(USER_NAME_KEY);
}

export function isLoggedIn(): boolean {
  const expiry = getSessionExpiry();
  return expiry !== null && expiry > Date.now();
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

export function getSessionExpiry(): number | null {
  if (typeof window === "undefined") return null;
  const value = Number(localStorage.getItem(SESSION_EXPIRY_KEY));
  return value > 0 ? value : null; // ms since epoch
}