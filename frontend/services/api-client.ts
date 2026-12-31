export const API_CONFIG = {
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api",
  springBootUrl: process.env.SPRING_BOOT_API_URL ?? "http://localhost:8080",
  useMocks: (process.env.NEXT_PUBLIC_USE_MOCKS ?? "true") === "true",
};

export interface ApiError {
  status: number;
  message: string;
  code?: string;
}

async function fetchCsrfToken(): Promise<string | null> {
  if (API_CONFIG.useMocks) return null;
  try {
    const res = await fetch(`${API_CONFIG.baseUrl}/csrf`, {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.token ?? null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const method = (options.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    const csrf = await fetchCsrfToken();
    if (csrf) headers.set("X-XSRF-TOKEN", csrf);
  }

  const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const err: ApiError = {
      status: res.status,
      message: `API request failed (${res.status})`,
    };
    throw err;
  }

  return (await res.json()) as T;
}
