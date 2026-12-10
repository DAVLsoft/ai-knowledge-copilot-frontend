import { useAuthStore } from "@/stores/authStore";
import type { User } from "@/types/user";

const AUTH_CHANNEL_NAME = "app:auth";
const AUTH_REFRESH_LOCK_NAME = "app:auth-refresh";
const LAST_REFRESH_STORAGE_KEY = "app:auth-last-refresh";
const CROSS_TAB_TOKEN_WAIT_MS = 150;

type BroadcastedToken = {
  accessToken: string;
  expiresAt: number | null;
  userId: string | null;
};

type AuthBroadcastMessage =
  | ({ type: "TOKEN_REFRESHED" } & BroadcastedToken)
  | {
      type: "LOGGED_IN";
      user: User;
      accessToken: string;
      expiresAt: number | null;
    }
  | { type: "LOGGED_OUT" };

type TokenWaiter = (token: BroadcastedToken) => void;

const tokenWaiters = new Set<TokenWaiter>();
let sharedChannel: BroadcastChannel | null = null;
let latestBroadcastedToken: (BroadcastedToken & { receivedAt: number }) | null =
  null;

const getRemainingSeconds = (expiresAt: number | null): number | undefined => {
  if (expiresAt === null) return undefined;

  const remainingMs = expiresAt - Date.now();
  return remainingMs > 0 ? remainingMs / 1000 : undefined;
};

const getChannel = (): BroadcastChannel | null => {
  if (typeof BroadcastChannel === "undefined") return null;

  sharedChannel ??= new BroadcastChannel(AUTH_CHANNEL_NAME);
  return sharedChannel;
};

const postAuthMessage = (message: AuthBroadcastMessage) => {
  try {
    getChannel()?.postMessage(message);
  } catch {
    // Ignore broadcast failures in restricted browser environments.
  }
};

export const recordCrossTabRefreshTimestamp = () => {
  try {
    window.localStorage.setItem(LAST_REFRESH_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage access errors (e.g. private browsing restrictions).
  }
};

export const getCrossTabRefreshTimestamp = (): number => {
  try {
    const raw = window.localStorage.getItem(LAST_REFRESH_STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) ? parsed : 0;
  } catch {
    return 0;
  }
};

export const broadcastTokenRefreshed = (
  accessToken: string,
  expiresAt: number | null,
  userId: string | null,
) => {
  recordCrossTabRefreshTimestamp();
  postAuthMessage({
    type: "TOKEN_REFRESHED",
    accessToken,
    expiresAt,
    userId,
  });
};

export const broadcastLogin = (
  user: User,
  accessToken: string,
  expiresAt: number | null,
) => {
  recordCrossTabRefreshTimestamp();
  postAuthMessage({
    type: "LOGGED_IN",
    user,
    accessToken,
    expiresAt,
  });
};

export const broadcastLogout = () => {
  postAuthMessage({ type: "LOGGED_OUT" });
};

export const withCrossTabRefreshLock = async <T>(
  task: () => Promise<T>,
): Promise<T> => {
  if (typeof navigator !== "undefined" && "locks" in navigator) {
    return navigator.locks.request(AUTH_REFRESH_LOCK_NAME, async () => task());
  }

  return task();
};

export const waitForCrossTabRefreshedToken = async (
  sinceTimestamp: number,
  previousToken: string | null,
): Promise<BroadcastedToken | null> => {
  if (
    latestBroadcastedToken &&
    latestBroadcastedToken.receivedAt >= sinceTimestamp &&
    latestBroadcastedToken.accessToken !== previousToken
  ) {
    return latestBroadcastedToken;
  }

  if (getCrossTabRefreshTimestamp() < sinceTimestamp) {
    return null;
  }

  return new Promise<BroadcastedToken | null>((resolve) => {
    let timeoutId = 0;

    const handleToken: TokenWaiter = (token) => {
      if (token.accessToken === previousToken) return;

      window.clearTimeout(timeoutId);
      tokenWaiters.delete(handleToken);
      resolve(token);
    };

    timeoutId = window.setTimeout(() => {
      tokenWaiters.delete(handleToken);
      resolve(null);
    }, CROSS_TAB_TOKEN_WAIT_MS);

    tokenWaiters.add(handleToken);
  });
};

type AuthSyncCallbacks = {
  onAccountChanged?: () => void;
  onLoggedIn?: () => void;
};

export const subscribeAuthSync = (
  callbacks?: AuthSyncCallbacks | (() => void),
) => {
  const { onAccountChanged, onLoggedIn } =
    typeof callbacks === "function"
      ? { onAccountChanged: callbacks, onLoggedIn: undefined }
      : (callbacks ?? {});
  const channel = getChannel();
  if (!channel) return () => undefined;

  const handleMessage = (event: MessageEvent<AuthBroadcastMessage>) => {
    const message = event.data;

    if (message.type === "LOGGED_OUT") {
      latestBroadcastedToken = null;
      if (useAuthStore.getState().status !== "unauthenticated") {
        useAuthStore.getState().logout();
      }
      return;
    }

    if (message.type === "LOGGED_IN") {
      const store = useAuthStore.getState();
      const previousUserId = store.user?.id ?? null;

      store.setAccessToken(
        message.accessToken,
        getRemainingSeconds(message.expiresAt),
      );
      store.setUser(message.user);
      store.setStatus("authenticated");
      onLoggedIn?.();

      if (previousUserId && previousUserId !== message.user.id) {
        onAccountChanged?.();
      }
      return;
    }

    const tokenPayload: BroadcastedToken = {
      accessToken: message.accessToken,
      expiresAt: message.expiresAt,
      userId: message.userId,
    };

    latestBroadcastedToken = {
      ...tokenPayload,
      receivedAt: Date.now(),
    };

    tokenWaiters.forEach((waiter) => waiter(tokenPayload));

    const store = useAuthStore.getState();
    const currentUserId = store.user?.id ?? null;

    if (currentUserId && message.userId && currentUserId !== message.userId) {
      store.logout();
      onAccountChanged?.();
      return;
    }

    if (store.status === "authenticated") {
      store.setAccessToken(
        message.accessToken,
        getRemainingSeconds(message.expiresAt),
      );
    }
  };

  channel.addEventListener("message", handleMessage);

  return () => {
    channel.removeEventListener("message", handleMessage);
  };
};
