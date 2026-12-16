import { getAuthToken, clearAuthSession } from "@/lib/auth";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export interface ApiError {
  success: false;
  message: string;
  error_code?: string;
  errors?: Record<string, string[]>;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { locale?: "ar" | "en"; campusId?: string; token?: string } = {}
): Promise<T> {
  const { locale = "ar", campusId, token, headers, ...rest } = options;
  const authToken = token ?? getAuthToken();

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Language": locale,
      ...(campusId ? { "X-Campus-ID": campusId } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
  });

  if (response.status === 401 && typeof window !== "undefined") {
    clearAuthSession();
    const currentLocale = window.location.pathname.split("/")[1] === "en" ? "en" : "ar";
    if (!window.location.pathname.endsWith("/login")) {
      window.location.href = `/${currentLocale}/login`;
    }
  }

  const data = await response.json();
  if (!response.ok) {
    throw data as ApiError;
  }
  return data as T;
}
