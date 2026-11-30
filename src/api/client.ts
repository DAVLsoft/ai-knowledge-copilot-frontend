import axios, { type InternalAxiosRequestConfig } from "axios";

import { ApiError, normalizeApiError } from "@/api/apiError";
import { useAuthStore } from "@/stores/authStore";

declare module "axios" {
  interface AxiosRequestConfig {
    requiresAuth?: boolean;
    _hadAuthToken?: boolean;
  }

  interface InternalAxiosRequestConfig {
    requiresAuth?: boolean;
    _hadAuthToken?: boolean;
  }
}

// In development, use the Vite proxy to avoid browser CORS restrictions.
// Set VITE_API_URL to an absolute HTTP(S) backend URL for deployments.

// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const baseURL = (() => {
  if (!configuredApiUrl) return "/api/v1";

  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    const url = new URL(configuredApiUrl);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error();
    }

    return url.toString().replace(/\/$/u, "");
  } catch {
    throw new Error("VITE_API_URL must be an absolute HTTP(S) URL.");
  }
})();

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  // Bearer-token auth does not require cookies. Enable this explicitly only
  // When a future backend uses cookie-based authentication.
  withCredentials: import.meta.env.VITE_API_WITH_CREDENTIALS === "true",
});

const emitApiError = (error: ApiError) => {
  window.dispatchEvent(
    new CustomEvent<ApiError>("app:api-error", { detail: error }),
  );
};

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (config.requiresAuth === false) return config;

  const token = useAuthStore.getState().accessToken;

  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
    config._hadAuthToken = true;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    if (!error.response) {
      const apiError = new ApiError(
        null,
        "NETWORK_ERROR",
        "Failed to connect to the server. Check your connection.",
      );

      emitApiError(apiError);

      return Promise.reject(apiError);
    }

    const apiError = normalizeApiError(
      error.response.status,
      error.response.data,
    );
    const hadToken = error.config?._hadAuthToken === true;

    if (apiError.status === 401 && hadToken) {
      const sessionError = new ApiError(
        401,
        "AUTH_SESSION_EXPIRED",
        "Your session has expired. Please log in again.",
      );

      useAuthStore.getState().logout();
      emitApiError(sessionError);

      return Promise.reject(sessionError);
    }

    if (
      apiError.status === 403 ||
      apiError.status === 404 ||
      (apiError.status !== null && apiError.status >= 500)
    ) {
      emitApiError(apiError);
    }

    return Promise.reject(apiError);
  },
);
