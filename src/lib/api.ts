import { authClient } from "./auth-client";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

let cachedToken: string | null = null;
let cachedAt = 0;

export function clearCachedJwt() {
  cachedToken = null;
  cachedAt = 0;
}

async function getJwtToken(forceRefresh = false): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const ageMs = Date.now() - cachedAt;
  if (!forceRefresh && cachedToken && ageMs < 60 * 1000) {
    return cachedToken;
  }

  try {
    const { data } = await authClient.token();
    if (data?.token) {
      cachedToken = data.token;
      cachedAt = Date.now();
      return cachedToken;
    }
  } catch {
    // User is not signed in
  }
  cachedToken = null;
  return null;
}

export interface ApiFetchOptions extends RequestInit {
  auth?: boolean;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { auth = false, headers = {}, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!reqHeaders.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (auth) {
    const token = await getJwtToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  let response = await fetch(url, { ...rest, headers: reqHeaders });

  // Retry once with refreshed token if JWT expired
  if (response.status === 401 && auth) {
    const fresh = await getJwtToken(true);
    if (fresh) {
      reqHeaders.set("Authorization", `Bearer ${fresh}`);
      response = await fetch(url, { ...rest, headers: reqHeaders });
    }
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message || `Request failed with status ${response.status}`,
      payload?.details
    );
  }

  return payload as T;
}
