import axios from "axios";

import { ApiError, normalizeApiError } from "@/api/apiError";
import {
  broadcastTokenRefreshed,
  waitForCrossTabRefreshedToken,
  withCrossTabRefreshLock,
} from "@/api/authSync";
import { useAuthStore } from "@/stores/authStore";
import type { RefreshResponse } from "@/types/auth";

// In development, use the Vite proxy to avoid browser CORS restrictions.
// Set VITE_API_URL to an absolute HTTP(S) backend URL for deployments.
// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
export const apiBaseURL = (() => {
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

// Refresh tokens live in HttpOnly cookies, so credentials must be sent by default.
export const apiWithCredentials =
  import.meta.env.VITE_API_WITH_CREDENTIALS !== "false";

export const apiDefaultHeaders = {
  // Forces CORS preflight on cross-origin cookie requests to mitigate simple-form CSRF.
  "X-Requested-With": "XMLHttpRequest",
} as const;

const MAX_PROACTIVE_REFRESH_BUFFER_MS = 30_000;
const PROACTIVE_REFRESH_TTL_RATIO = 0.2;

// Dedicated client without auth/toast interceptors so /refresh never recurses or double-toasts.
const refreshClient = axios.create({
  baseURL: apiBaseURL,
  timeout: 15_000,
  withCredentials: apiWithCredentials,
  headers: apiDefaultHeaders,
});

export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiError(
        null,
        "NETWORK_ERROR",
        "Failed to connect to the server. Check your connection.",
      );
    }

    return normalizeApiError(error.response.status, error.response.data);
  }

  return new ApiError(null, "UNKNOWN_ERROR", "The request failed.");
};

export const isTokenExpiringSoon = (): boolean => {
  const { accessToken, accessTokenExpiresAt, accessTokenTtlMs } =
    useAuthStore.getState();

  if (!accessToken || accessTokenExpiresAt === null) return false;

  const dynamicBuffer =
    accessTokenTtlMs === null
      ? MAX_PROACTIVE_REFRESH_BUFFER_MS
      : Math.min(
          MAX_PROACTIVE_REFRESH_BUFFER_MS,
          Math.floor(accessTokenTtlMs * PROACTIVE_REFRESH_TTL_RATIO),
        );

  return Date.now() >= accessTokenExpiresAt - dynamicBuffer;
};

type RefreshOptions = {
  failedToken?: string;
  timeout?: number;
};

let refreshPromise: Promise<string> | null = null;

const performLockedRefresh = async (
  startSessionVersion: number,
  lockRequestedAt: number,
  failedToken?: string,
  timeout?: number,
): Promise<string> => {
  const storeInLock = useAuthStore.getState();

  if (storeInLock.sessionVersion !== startSessionVersion) {
    throw new ApiError(401, "AUTH_LOGGED_OUT", "Session has ended.");
  }

  if (
    failedToken &&
    storeInLock.accessToken &&
    storeInLock.accessToken !== failedToken
  ) {
    return storeInLock.accessToken;
  }

  // Adopt a token rotated by another tab while waiting for the lock.
  const crossTabToken = await waitForCrossTabRefreshedToken(
    lockRequestedAt,
    failedToken ?? storeInLock.accessToken,
  );

  if (crossTabToken) {
    if (useAuthStore.getState().sessionVersion !== startSessionVersion) {
      throw new ApiError(401, "AUTH_LOGGED_OUT", "Session has ended.");
    }

    const remainingSeconds =
      crossTabToken.expiresAt === null
        ? undefined
        : Math.max(0, (crossTabToken.expiresAt - Date.now()) / 1000);

    useAuthStore
      .getState()
      .setAccessToken(crossTabToken.accessToken, remainingSeconds);

    return crossTabToken.accessToken;
  }

  let responseData: RefreshResponse;
  try {
    const response = await refreshClient.post<RefreshResponse>(
      "/refresh",
      null,
      timeout ? { timeout } : undefined,
    );
    responseData = response.data;
  } catch (error) {
    throw toApiError(error);
  }

  // Guard against zombie tokens if logout happened while /refresh was in flight.
  if (useAuthStore.getState().sessionVersion !== startSessionVersion) {
    throw new ApiError(401, "AUTH_LOGGED_OUT", "Session has ended.");
  }

  useAuthStore
    .getState()
    .setAccessToken(responseData.access_token, responseData.expires_in);

  const updatedStore = useAuthStore.getState();
  broadcastTokenRefreshed(
    responseData.access_token,
    updatedStore.accessTokenExpiresAt,
    updatedStore.user?.id ?? null,
  );

  return responseData.access_token;
};

export const refreshAccessTokenOnce = async (
  options: RefreshOptions = {},
): Promise<string> => {
  const { failedToken, timeout } = options;
  const initialStore = useAuthStore.getState();

  // Reuse a newer token already rotated by an earlier 401 or proactive refresh.
  if (
    failedToken &&
    initialStore.accessToken &&
    initialStore.accessToken !== failedToken
  ) {
    return initialStore.accessToken;
  }

  const startSessionVersion = initialStore.sessionVersion;
  const lockRequestedAt = Date.now();

  refreshPromise ??= withCrossTabRefreshLock(async () =>
    performLockedRefresh(
      startSessionVersion,
      lockRequestedAt,
      failedToken,
      timeout,
    ),
  ).finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
};
