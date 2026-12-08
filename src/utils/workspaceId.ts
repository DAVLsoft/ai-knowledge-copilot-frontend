import { ApiError } from "@/api/apiError";

const WORKSPACE_UUID_PATTERN =
  /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;

export const isWorkspaceId = (value: unknown): value is string =>
  typeof value === "string" && WORKSPACE_UUID_PATTERN.test(value);

export const requireWorkspaceId = (value: unknown): string => {
  if (!isWorkspaceId(value)) {
    throw new ApiError(
      400,
      "INVALID_WORKSPACE_ID",
      "A valid workspace ID is required.",
    );
  }

  return value;
};
