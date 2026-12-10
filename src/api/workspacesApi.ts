import { ApiError } from "@/api/apiError";
import { api } from "@/api/client";
import type { Workspace, WorkspaceListResponse } from "@/types/workspace";
import { isWorkspaceId } from "@/utils/workspaceId";

const isWorkspace = (value: unknown): value is Workspace => {
  if (typeof value !== "object" || value === null) return false;

  const workspace = value as Record<string, unknown>;
  return (
    isWorkspaceId(workspace.id) &&
    typeof workspace.name === "string" &&
    typeof workspace.owner_id === "string" &&
    typeof workspace.created_at === "string" &&
    typeof workspace.updated_at === "string"
  );
};

const parseWorkspace = (payload: unknown): Workspace => {
  if (isWorkspace(payload)) return payload;

  throw new ApiError(
    null,
    "INVALID_WORKSPACE_RESPONSE",
    "The server returned an invalid workspace.",
  );
};

const parseWorkspaceList = (payload: unknown): WorkspaceListResponse => {
  if (typeof payload === "object" && payload !== null) {
    const response = payload as Record<string, unknown>;
    if (
      Number.isInteger(response.total) &&
      Number.isInteger(response.limit) &&
      Number.isInteger(response.offset) &&
      Array.isArray(response.items) &&
      response.items.every(isWorkspace)
    ) {
      return payload as WorkspaceListResponse;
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
  return parseWorkspaceList(data).items;
};

export const createWorkspace = async (name: string): Promise<Workspace> => {
  const { data } = await api.post<unknown>("/workspaces", { name });
  return parseWorkspace(data);
};
