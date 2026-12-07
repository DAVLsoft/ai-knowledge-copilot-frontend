import type { User } from "@/types/user";

export type LoginResponse = {
  access_token: string;
  token_type: "bearer" | "Bearer";
  user: User;
  expires_in: number;
};

export type RegisterRequest = {
  email: string;
  username: string;
  password: string;
};

export type RefreshResponse = {
  access_token: string;
  token_type: "bearer" | "Bearer";
  expires_in: number;
};
