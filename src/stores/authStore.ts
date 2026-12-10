import { create } from "zustand";

import { useChatStore } from "@/stores/chatStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { User } from "@/types/user";

type Status = "loading" | "authenticated" | "unauthenticated";

const computeExpiresAt = (expiresIn?: number): number | null => {
  if (
    typeof expiresIn !== "number" ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0
  ) {
    return null;
  }

  return Date.now() + expiresIn * 1000;
};

type AuthState = {
  accessToken: string | null;
  accessTokenExpiresAt: number | null;
  accessTokenTtlMs: number | null;
  sessionVersion: number;
  user: User | null;
  status: Status;
  setAccessToken: (token: string, expiresIn?: number) => void;
  setStatus: (state: Status) => void;
  setUser: (user: User) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  accessTokenExpiresAt: null,
  accessTokenTtlMs: null,
  sessionVersion: 0,
  user: null,
  status: "loading",

  setAccessToken: (accessToken, expiresIn) =>
    set({
      accessToken,
      accessTokenExpiresAt: computeExpiresAt(expiresIn),
      accessTokenTtlMs:
        typeof expiresIn === "number" &&
        Number.isFinite(expiresIn) &&
        expiresIn > 0
          ? expiresIn * 1000
          : null,
    }),
  setStatus: (status: Status) => set({ status }),
  setUser: (user) => set({ user }),
  logout: () => {
    useChatStore.getState().reset();
    useWorkspaceStore.getState().reset();
    set((state) => ({
      accessToken: null,
      accessTokenExpiresAt: null,
      accessTokenTtlMs: null,
      sessionVersion: state.sessionVersion + 1,
      user: null,
      status: "unauthenticated",
    }));
  },
}));
