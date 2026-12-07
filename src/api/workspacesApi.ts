import { ApiError } from "@/api/apiError";
import { api } from "@/api/client";
import type { Workspace } from "@/types/workspace";

const isWorkspace = (value: unknown): value is Workspace => {
  if (typeof value !== "object" || value === null) return false;

  const workspace = value as Record<string, unknown>;
  return typeof workspace.id === "string" && typeof workspace.name === "string";
};

const parseWorkspaceList = (payload: unknown): Workspace[] => {
  if (Array.isArray(payload)) {
    if (payload.every(isWorkspace)) return payload;
  } else if (typeof payload === "object" && payload !== null) {
    if (isWorkspace(payload)) return [payload];

    const response = payload as Record<string, unknown>;
    for (const key of ["workspaces", "items", "results", "data"]) {
      if (key in response) {
        return parseWorkspaceList(response[key]);
      }
    }
  }

  throw new ApiError(
    null,
    "INVALID_WORKSPACES_RESPONSE",
    "The server returned workspaces in an unsupported format.",
  );
};

export const getWorkspaces = async (): Promise<Workspace[]> => {
  const { data } = await api.get<unknown>("/workspaces");
  return parseWorkspaceList(data);
};

export const createWorkspace = async (name: string): Promise<Workspace> => {
  const { data } = await api.post<Workspace>("/workspaces", { name });
  return data;
};
