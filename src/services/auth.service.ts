
import { apiRequest } from "@/lib/api";
import {
  setAccessToken,
  clearAccessToken,
} from "@/lib/auth-session";

import type {
  LoginCredentials,
  LoginResponse,
} from "@/types/auth";

export async function login(
  credentials: LoginCredentials
): Promise<LoginResponse["data"]> {
  const response = await apiRequest<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    }
  );

  if (!response.success || !response.data?.accessToken) {
    throw new Error(
      "Login failed. Please check your details and try again."
    );
  }

  setAccessToken(response.data.accessToken);

  return response.data;
}

export async function logout(): Promise<void> {
  try {
    await apiRequest("/auth/logout", {
      method: "POST",
    });
  } finally {
    // Clear the local session even if the server request fails.
    clearAccessToken();
  }
}
