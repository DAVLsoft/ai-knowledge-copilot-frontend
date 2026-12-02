import { api } from "@/api/client";
import type { WorkspaceDocument } from "@/types/workspaceDocument";

export const uploadDocument = async (
  workspaceId: string,
  file: File,
  onProgress?: (percentage: number) => void,
): Promise<WorkspaceDocument> => {
  const formData = new FormData();

  formData.append("file", file);

  const { data } = await api.post<WorkspaceDocument>(
    `/workspaces/${workspaceId}/documents`,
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
  const { data } = await api.get<WorkspaceDocument[]>(
    `/workspaces/${workspaceId}/documents`,
    { signal },
  );

  return data;
};
