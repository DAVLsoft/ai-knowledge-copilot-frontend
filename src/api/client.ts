import axios, { type InternalAxiosRequestConfig } from "axios";

import { ApiError, normalizeApiError } from "@/api/apiError";
import {
  apiBaseURL,
  apiWithCredentials,
  isTokenExpiringSoon,
  refreshAccessTokenOnce,
  toApiError,
} from "@/api/authRefresh";
import { broadcastLogout } from "@/api/authSync";
import { useAuthStore } from "@/stores/authStore";

export { refreshAccessTokenOnce };

declare module "axios" {
  interface AxiosRequestConfig {
    requiresAuth?: boolean;
    skipAuthRefresh?: boolean;
    suppressErrorToast?: boolean;
    _authToken?: string;
    _hadAuthToken?: boolean;
    _retry?: boolean;
  }

  interface InternalAxiosRequestConfig {
    requiresAuth?: boolean;
    skipAuthRefresh?: boolean;
    suppressErrorToast?: boolean;
    _authToken?: string;
    _hadAuthToken?: boolean;
    _retry?: boolean;
  }
}

export const api = axios.create({
  baseURL: apiBaseURL,
  timeout: 15_000,
  withCredentials: apiWithCredentials,
});

const emitApiError = (error: ApiError) => {
  window.dispatchEvent(
    new CustomEvent<ApiError>("app:api-error", { detail: error }),
  );
};

const handleSessionExpired = (): ApiError => {
  const sessionError = new ApiError(
    401,
    "AUTH_SESSION_EXPIRED",
    "Your session has expired. Please log in again.",
  );

  if (useAuthStore.getState().status === "authenticated") {
    useAuthStore.getState().logout();
    broadcastLogout();
    emitApiError(sessionError);
  }

  return sessionError;
};

const isAuthRejection = (error: unknown): boolean =>
  error instanceof ApiError && (error.status === 401 || error.status === 403);

const handleUnauthorizedResponse = async (
  originalRequest: InternalAxiosRequestConfig,
  apiError: ApiError,
) => {
  // Ignore late 401s from in-flight requests after explicit logout.
  if (useAuthStore.getState().status !== "authenticated") {
    return Promise.reject(apiError);
  }

  if (originalRequest._retry) {
    return Promise.reject(handleSessionExpired());
  }

  originalRequest._retry = true;

  try {
    await refreshAccessTokenOnce({ failedToken: originalRequest._authToken });
  } catch (refreshError) {
    if (
      refreshError instanceof ApiError &&
      refreshError.code === "AUTH_LOGGED_OUT"
    ) {
      return Promise.reject(refreshError);
    }

    if (isAuthRejection(refreshError)) {
      return Promise.reject(handleSessionExpired());
    }

    // Transient network/5xx failure during refresh: keep session alive and report error.
    const normalizedError = toApiError(refreshError);
    emitApiError(normalizedError);
    return Promise.reject(normalizedError);
  }

  if (useAuthStore.getState().status !== "authenticated") {
    return Promise.reject(apiError);
  }

  // Retry outside refresh try/catch so non-401 retry failures propagate normally.
  return api(originalRequest);
};

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (config.requiresAuth === false) {
    config.headers.delete("Authorization");
    config._hadAuthToken = false;
    config._authToken = undefined;
    return config;
  }

  const store = useAuthStore.getState();

  if (
    !config.skipAuthRefresh &&
    !config._retry &&
    store.status === "authenticated" &&
    isTokenExpiringSoon()
  ) {
    try {
      await refreshAccessTokenOnce({
        failedToken: store.accessToken ?? undefined,
      });
    } catch (refreshError) {
      if (
        refreshError instanceof ApiError &&
        refreshError.code === "AUTH_LOGGED_OUT"
      ) {
        return Promise.reject(refreshError);
      }

      if (isAuthRejection(refreshError)) {
        return Promise.reject(handleSessionExpired());
      }
    }
  }

  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
    config._authToken = token;
    config._hadAuthToken = true;
  } else {
    config.headers.delete("Authorization");
    config._authToken = undefined;
    config._hadAuthToken = false;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isCancel(error) || error instanceof ApiError) {
      return Promise.reject(error);
    }
    // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    if (!error.response) {
      const apiError = toApiError(error);
      if (!error.config?.suppressErrorToast) {
        emitApiError(apiError);
      }
      return Promise.reject(apiError);
    }

    const apiError = normalizeApiError(
      error.response.status,
      error.response.data,
    );
    const originalRequest = error.config;

    if (
      apiError.status === 401 &&
      originalRequest?._hadAuthToken === true &&
      originalRequest.skipAuthRefresh !== true
    ) {
      return handleUnauthorizedResponse(originalRequest, apiError);
    }

    const shouldToast =
      !originalRequest?.suppressErrorToast &&
      (apiError.status === 403 ||
        apiError.status === 404 ||
        (apiError.status === 429 && originalRequest?.requiresAuth !== false) ||
        (apiError.status !== null && apiError.status >= 500));

    if (shouldToast) {
      emitApiError(apiError);
    }

    return Promise.reject(apiError);
  },
);
