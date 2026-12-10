import { api } from "@/api/client";
import type {
  Workspace,
  WorkspaceMutationResponse,
  WorkspacesQueryParams,
  WorkspacesResponse,
} from "@/types/workspace";
import { requireWorkspaceId } from "@/utils/workspaceId";

const WORKSPACES_PAGE_LIMIT = 100;

export const getWorkspaces = async (
  params?: WorkspacesQueryParams,
  signal?: AbortSignal,
): Promise<WorkspacesResponse> => {
  const { data } = await api.get<WorkspacesResponse>("/workspaces", {
    params,
    signal,
  });
  return data;
};

const fetchWorkspacePages = async (
  offset: number,
  workspacesById: Map<string, Workspace>,
  signal?: AbortSignal,
): Promise<Workspace[]> => {
  const response = await getWorkspaces(
    { limit: WORKSPACES_PAGE_LIMIT, offset },
    signal,
  );

  for (const workspace of response.items) {
    workspacesById.set(workspace.id, workspace);
  }

  const nextOffset = offset + response.items.length;

  if (response.items.length === 0 || nextOffset >= response.total) {
    return Array.from(workspacesById.values());
  }

  return fetchWorkspacePages(nextOffset, workspacesById, signal);
};

export const getAllWorkspaces = async (
  signal?: AbortSignal,
): Promise<Workspace[]> => fetchWorkspacePages(0, new Map(), signal);

export const createWorkspace = async (name: string): Promise<Workspace> => {
  const { data } = await api.post<WorkspaceMutationResponse>(
    "/workspaces",
    {
      name: name.trim(),
    },
    { suppressErrorToast: true },
  );
  return {
    ...data,
    documents_count: 0,
  };
};

export const updateWorkspace = async (
  workspaceId: string,
  name: string,
): Promise<WorkspaceMutationResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.patch<WorkspaceMutationResponse>(
    `/workspaces/${validWorkspaceId}`,
    {
      name: name.trim(),
    },
    { suppressErrorToast: true },
  );
  return data;
};

export const deleteWorkspace = async (workspaceId: string): Promise<void> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  await api.delete(`/workspaces/${validWorkspaceId}`);
};
