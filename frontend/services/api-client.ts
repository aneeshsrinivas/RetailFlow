export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  springBootUrl: process.env.SPRING_BOOT_API_URL ?? "http://localhost:8080",
  useMocks:
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_USE_MOCKS === "true",
};

export interface ApiError {
  status: number;
  message: string;
  code?: string;
  details?: unknown;
}

async function fetchCsrfToken(): Promise<string | null> {
  if (API_CONFIG.useMocks) return null;
  const res = await fetch(`${API_CONFIG.baseUrl}/csrf`, {
    credentials: "include",
  });
  if (!res.ok) return null;
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("json")) return null;
  const data = (await res.json()) as { token?: string };
  return data?.token ?? null;
}

export async function apiRequest<T = void>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (
    !isFormData &&
    options.body !== undefined &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const method = (options.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const csrf = await fetchCsrfToken();
    if (csrf) {
      headers.set("X-XSRF-TOKEN", csrf);
    } else if (!API_CONFIG.useMocks) {
      throw {
        status: 403,
        code: "CSRF_UNAVAILABLE",
        message:
          "Security token could not be obtained. Please refresh and try again.",
      } satisfies ApiError;
    }
  }

  const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    if (
      res.status === 401 &&
      typeof window !== "undefined" &&
      !path.startsWith("/auth/") &&
      !path.startsWith("/onboarding/")
    ) {
      window.dispatchEvent(new Event("retailflow:unauthorized"));
    }
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    let details: unknown;
    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("json")) {
      try {
        const body = (await res.json()) as {
          message?: string;
          detail?: string;
          code?: string;
        };
        message = body.message ?? body.detail ?? message;
        if (body.code) code = body.code;
        details = body;
      } catch {
        // Ignore malformed JSON error bodies
      }
    }
    throw { status: res.status, message, code, details } satisfies ApiError;
  }

  // Handle HTTP 204 No Content and empty responses cleanly
  if (res.status === 204 || res.status === 205) {
    return undefined as T;
  }

  const contentLength = res.headers.get("content-length");
  if (contentLength === "0") {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("json")) {
    return (await res.json()) as T;
  }

  return undefined as T;
}
