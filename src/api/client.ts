import axios, { type InternalAxiosRequestConfig } from "axios";
import { ApiError, normalizeApiError } from "@/api/api-error";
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

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL,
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
  (error: unknown) => {
    if (axios.isCancel(error)) return Promise.reject(error);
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
      (apiError.status !== null && apiError.status >= 500)
    ) {
      emitApiError(apiError);
    }

    return Promise.reject(apiError);
  },
);
