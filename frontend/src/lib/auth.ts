export const AUTH_COOKIE = "sms_token";
export const USER_COOKIE = "sms_user";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface AuthRole {
  code: string;
  name_ar: string;
  name_en: string;
}

export interface AuthUser {
  uuid: string;
  name_ar: string;
  name_en: string;
  email: string;
  roles: AuthRole[];
}

function setCookie(name: string, value: string, maxAge: number) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0`;
}

export function setAuthSession(token: string, user: AuthUser) {
  setCookie(AUTH_COOKIE, token, COOKIE_MAX_AGE);
  setCookie(USER_COOKIE, JSON.stringify(user), COOKIE_MAX_AGE);
}

export function getAuthToken(): string | null {
  return getCookie(AUTH_COOKIE);
}

export function getStoredUser(): AuthUser | null {
  const raw = getCookie(USER_COOKIE);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

let cachedUserRaw: string | null = null;
let cachedUser: AuthUser | null = null;

/** Stable-snapshot variant of getStoredUser(), for useSyncExternalStore. */
export function getStoredUserSnapshot(): AuthUser | null {
  const raw = getCookie(USER_COOKIE);
  if (raw !== cachedUserRaw) {
    cachedUserRaw = raw;
    cachedUser = raw
      ? (() => {
          try {
            return JSON.parse(raw) as AuthUser;
          } catch {
            return null;
          }
        })()
      : null;
  }
  return cachedUser;
}

export function getStoredUserServerSnapshot(): AuthUser | null {
  return null;
}

function noopSubscribe() {
  return () => {};
}

export { noopSubscribe as subscribeToStoredUser };

export function clearAuthSession() {
  deleteCookie(AUTH_COOKIE);
  deleteCookie(USER_COOKIE);
}

const ROLE_DASHBOARD: Record<string, string> = {
  R01_SUPER_ADMIN: "super-admin/dashboard",
  R02_SCHOOL_OWNER: "owner/dashboard",
  R09_TEACHER: "teacher/dashboard",
  R15_PARENT: "parent/dashboard",
  R16_STUDENT: "student/dashboard",
};

export function dashboardPathForUser(user: AuthUser, locale: string): string {
  for (const role of user.roles) {
    const path = ROLE_DASHBOARD[role.code];
    if (path) return `/${locale}/${path}`;
  }
  return `/${locale}/school/dashboard`;
}

export function logout(locale: string) {
  clearAuthSession();
  if (typeof window !== "undefined") {
    window.location.href = `/${locale}/login`;
  }
}
