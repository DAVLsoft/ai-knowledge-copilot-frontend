import { create } from "zustand";

import type { User } from "@/types/user";

type Status = "loading" | "authenticated" | "unauthenticated";

type AuthState = {
  accessToken: string | null;
  user: User | null;
  status: Status;
  setAccessToken: (token: string) => void;
  setStatus: (state: Status) => void;
  setUser: (user: User) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  status: "loading",

  setAccessToken: (accessToken) => set({ accessToken }),
  setStatus: (status: Status) => set({ status }),
  setUser: (user) => set({ user }),
  logout: () =>
    set({ accessToken: null, user: null, status: "unauthenticated" }),
}));
