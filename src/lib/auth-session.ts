
"use client";

type SessionStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated";

let accessToken: string | null = null;
let sessionStatus: SessionStatus = "loading";

let restorePromise: Promise<boolean> | null = null;

const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function getApiBaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  return url.replace(/\/+$/, "");
}

export function setAccessToken(token: string): void {
  accessToken = token;
  sessionStatus = "authenticated";
  notifyListeners();
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function clearAccessToken(): void {
  accessToken = null;
  sessionStatus = "unauthenticated";
  notifyListeners();
}

export function getSessionStatus(): SessionStatus {
  return sessionStatus;
}

export function subscribeToSession(
  listener: () => void
): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/**
 * Restore the session after a browser refresh.
 * The refresh token is sent automatically as an HttpOnly cookie.
 */
export async function restoreSession(): Promise<boolean> {
  if (accessToken) {
    return true;
  }

  if (restorePromise) {
    return restorePromise;
  }

  restorePromise = (async () => {
    sessionStatus = "loading";
    notifyListeners();

    try {
      const baseUrl = getApiBaseUrl();

      const refreshResponse = await fetch(
        `${baseUrl}/auth/refresh`,
        {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!refreshResponse.ok) {
        clearAccessToken();
        return false;
      }

      const refreshResult = await refreshResponse.json();

      const newToken = refreshResult?.data?.accessToken;

      if (!newToken || typeof newToken !== "string") {
        clearAccessToken();
        return false;
      }

      accessToken = newToken;

      // Verify that the restored session still has access.
      const userResponse = await fetch(
        `${baseUrl}/auth/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${newToken}`,
          },
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!userResponse.ok) {
        clearAccessToken();
        return false;
      }

      sessionStatus = "authenticated";
      notifyListeners();

      return true;
    } catch {
      clearAccessToken();
      return false;
    } finally {
      restorePromise = null;
    }
  })();

  return restorePromise;
}
