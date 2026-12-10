import { ApiError } from "@/api/apiError";
import { api } from "@/api/client";
import type { WorkspaceDocument } from "@/types/workspaceDocument";
import { requireWorkspaceId } from "@/utils/workspaceId";

const isWorkspaceDocument = (value: unknown): value is WorkspaceDocument => {
  if (typeof value !== "object" || value === null) return false;

  const document = value as Record<string, unknown>;
  return (
    typeof document.id === "string" &&
    typeof document.workspace_id === "string" &&
    typeof document.filename === "string" &&
    (document.status === "pending" ||
      document.status === "processed" ||
      document.status === "failed") &&
    (typeof document.failure_reason === "string" ||
      document.failure_reason === null) &&
    typeof document.created_at === "string" &&
    typeof document.updated_at === "string"
  );
};

const parseWorkspaceDocuments = (payload: unknown): WorkspaceDocument[] => {
  if (Array.isArray(payload)) {
    if (payload.every(isWorkspaceDocument)) return payload;
  } else if (typeof payload === "object" && payload !== null) {
    const response = payload as Record<string, unknown>;
    for (const key of ["documents", "items", "results", "data"]) {
      if (key in response) {
        return parseWorkspaceDocuments(response[key]);
      }
    }
  }

  throw new ApiError(
    null,
    "INVALID_DOCUMENTS_RESPONSE",
    "The server returned documents in an unsupported format.",
  );
};

export const uploadDocument = async (
  workspaceId: string,
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<WorkspaceDocument> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const formData = new FormData();

  formData.append("file", file);

  const { data } = await api.post<WorkspaceDocument>(
    `/workspaces/${validWorkspaceId}/documents`,
    formData,
    {
      onUploadProgress: (event) => {
        const totalBytes = event.total ?? file.size;
        const percentage =
          totalBytes > 0
            ? Math.min(99, Math.floor((event.loaded / totalBytes) * 100))
            : 0;

        onProgress?.(percentage);
      },
    },
  );

  return data;
};

export const getWorkspaceDocuments = async (
  workspaceId: string,
  signal?: AbortSignal,
): Promise<WorkspaceDocument[]> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.get<unknown>(
    `/workspaces/${validWorkspaceId}/documents`,
    { signal },
  );

  return parseWorkspaceDocuments(data);
};
