import { ApiError } from "@/api/apiError";

const CHAT_UUID_PATTERN = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;

export const requireChatId = (value: unknown): string => {
  if (typeof value !== "string" || !CHAT_UUID_PATTERN.test(value)) {
    throw new ApiError(400, "INVALID_CHAT_ID", "A valid chat ID is required.");
  }

  return value;
};
