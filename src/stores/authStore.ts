import type { User } from "@/types/user";
import { create } from "zustand";

type AuthState = {
  accessToken: string | null;
  user: User | null;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,

  setSession: (accessToken, user) => set({ accessToken, user }),
  setUser: (user) => set({ user }),
  logout: () => set({ accessToken: null, user: null }),
}));
