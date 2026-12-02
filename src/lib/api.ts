
import {
  getAccessToken,
  setAccessToken,
  clearAccessToken,
} from "./auth-session";

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return url.replace(/\/+$/, "");
}

const API_BASE_URL = getApiBaseUrl();

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

interface RefreshResponse {
  success: boolean;
  data?: {
    accessToken?: string;
  };
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        clearAccessToken();
        return null;
      }

      const result =
        (await response.json()) as RefreshResponse;

      const newToken = result.data?.accessToken;

      if (!newToken || typeof newToken !== "string") {
        clearAccessToken();
        return null;
      }

      setAccessToken(newToken);
      return newToken;
    } catch {
      clearAccessToken();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

function isAuthEndpoint(endpoint: string): boolean {
  return endpoint.startsWith("/auth/");
}

async function sendRequest(
  endpoint: string,
  options: RequestInit,
  token: string | null
): Promise<Response> {
  const headers = new Headers(options.headers);

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  } else {
    headers.delete("Authorization");
  }

  return fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });
}

async function parseResponse<T>(
  response: Response
): Promise<T> {
  const result: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const errorData = result as ApiErrorResponse | null;

    throw new ApiError(
      errorData?.message || "The request could not be completed.",
      response.status
    );
  }

  return result as T;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    const token = getAccessToken();

    response = await sendRequest(
      endpoint,
      options,
      token
    );

    // Refresh and retry protected requests only once.
    if (
      response.status === 401 &&
      token &&
      !isAuthEndpoint(endpoint)
    ) {
      const newToken = await refreshAccessToken();

      if (newToken) {
        response = await sendRequest(
          endpoint,
          options,
          newToken
        );
      }
    }
  } catch {
    throw new ApiError(
      "Unable to connect to the server. Please try again.",
      0
    );
  }

  return parseResponse<T>(response);
}
