import { api, refreshAccessTokenOnce } from "@/api/client";
import type { RegisterRequest, LoginResponse } from "@/types/auth";
import type { User } from "@/types/user";

export const registerUser = async (data: RegisterRequest) => {
  const response = await api.post<User>("/register", data, {
    requiresAuth: false,
  });

  return response.data;
};

export const loginUser = async (username: string, password: string) => {
  const body = new URLSearchParams({ username, password });

  const response = await api.post<LoginResponse>("/login", body, {
    requiresAuth: false,
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  return response.data;
};

export const getCurrentUser = async (options?: {
  skipAuthRefresh?: boolean;
}) => {
  const response = await api.get<User>("/auth/me", {
    skipAuthRefresh: options?.skipAuthRefresh,
  });

  return response.data;
};

export const refreshAccessToken = async (timeout?: number) => {
  return refreshAccessTokenOnce({ timeout });
};

export const logout = async () => {
  await api.post("/logout", null, {
    skipAuthRefresh: true,
  });
};
