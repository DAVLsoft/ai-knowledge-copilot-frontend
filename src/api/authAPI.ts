import { api } from "@/api/client";
import type { User } from "@/types/user";

type LoginResponse = {
  access_token: string;
  token_type: "bearer" | "Bearer";
  user: User;
};

type RegisterRequest = {
  email: string;
  username: string;
  password: string;
};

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

export const getCurrentUser = async () => {
  const response = await api.get<User>("/users/me");

  return response.data;
};
