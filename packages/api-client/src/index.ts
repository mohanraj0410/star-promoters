export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    return process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
}

export interface ApiFetchOptions extends RequestInit {
  token?: string | null;
  isMultipart?: boolean;
}

export async function apiRequest<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const baseUrl = getApiBaseUrl().replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const headers = new Headers(options.headers || {});

  if (!options.isMultipart && !headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (options.token) {
    headers.set("Authorization", `Bearer ${options.token}`);
  } else if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem("sp_access_token");
    if (stored && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${stored}`);
    }
  }

  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...options,
    headers,
    cache: options.cache ?? "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    if (isJson && payload && typeof payload === "object" && "error" in payload) {
      const errObj = (payload as { error: { code?: string; message?: string; details?: unknown } }).error;
      throw new ApiClientError(
        response.status,
        errObj.code || "API_ERROR",
        errObj.message || `Request failed with status ${response.status}`,
        errObj.details
      );
    }
    throw new ApiClientError(
      response.status,
      "HTTP_ERROR",
      typeof payload === "string" && payload ? payload : `Request failed (${response.status})`
    );
  }

  return payload as T;
}
