import { ApiError } from "@/api/apiError";
import { api } from "@/api/client";
import type { WorkspaceDocument } from "@/types/workspaceDocument";
import { requireWorkspaceId } from "@/utils/workspaceId";

const DOCUMENT_UPLOAD_TIMEOUT_MS = 120_000;
const DOCUMENTS_PAGE_LIMIT = 100;

export interface WorkspaceDocumentsQueryParams {
  limit?: number;
  offset?: number;
  search?: string;
  status?: WorkspaceDocument["status"];
  format?: "pdf" | "docx" | "txt" | "md";
  sort_by?: "filename" | "status" | "created_at" | "updated_at";
  sort_order?: "asc" | "desc";
}

export interface WorkspaceDocumentsPage {
  items: WorkspaceDocument[];
  total: number;
}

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
      document.failure_reason === null ||
      document.failure_reason === undefined) &&
    typeof document.created_at === "string" &&
    typeof document.updated_at === "string"
  );
};

const normalizeDocument = (document: WorkspaceDocument): WorkspaceDocument => ({
  ...document,
  failure_reason: document.failure_reason ?? null,
});

const parseWorkspaceDocumentsPage = (
  payload: unknown,
): WorkspaceDocumentsPage => {
  if (Array.isArray(payload)) {
    if (payload.every(isWorkspaceDocument)) {
      const items = payload.map(normalizeDocument);
      return { items, total: items.length };
    }
  } else if (typeof payload === "object" && payload !== null) {
    const response = payload as Record<string, unknown>;
    const rawTotal =
      typeof response.total === "number" && Number.isFinite(response.total)
        ? response.total
        : undefined;

    for (const key of ["items", "documents", "results", "data"]) {
      if (key in response) {
        const parsed = parseWorkspaceDocumentsPage(response[key]);
        return {
          items: parsed.items,
          total: rawTotal ?? parsed.total,
        };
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
  signal?: AbortSignal,
): Promise<WorkspaceDocument> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const formData = new FormData();

  formData.append("file", file);

  const { data } = await api.post<WorkspaceDocument>(
    `/workspaces/${validWorkspaceId}/documents`,
    formData,
    {
      timeout: DOCUMENT_UPLOAD_TIMEOUT_MS,
      signal,
      suppressErrorToast: true,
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

  return normalizeDocument(data);
};

const fetchWorkspaceDocumentPages = async (
  validWorkspaceId: string,
  offset: number,
  pageLimit: number,
  documentsById: Map<string, WorkspaceDocument>,
  options?: {
    params?: WorkspaceDocumentsQueryParams;
    signal?: AbortSignal;
    suppressErrorToast?: boolean;
  },
): Promise<WorkspaceDocumentsPage> => {
  const { data } = await api.get<unknown>(
    `/workspaces/${validWorkspaceId}/documents`,
    {
      params: {
        ...options?.params,
        limit: pageLimit,
        offset,
      },
      signal: options?.signal,
      suppressErrorToast: options?.suppressErrorToast,
    },
  );

  const { items, total } = parseWorkspaceDocumentsPage(data);

  for (const item of items) {
    documentsById.set(item.id, item);
  }

  const nextOffset = offset + items.length;

  if (
    options?.params?.limit !== undefined ||
    items.length === 0 ||
    nextOffset >= total ||
    items.length < pageLimit
  ) {
    return {
      items: Array.from(documentsById.values()),
      total: Math.max(total, documentsById.size),
    };
  }

  return fetchWorkspaceDocumentPages(
    validWorkspaceId,
    nextOffset,
    pageLimit,
    documentsById,
    options,
  );
};

export const getWorkspaceDocuments = async (
  workspaceId: string,
  options?: {
    params?: WorkspaceDocumentsQueryParams;
    signal?: AbortSignal;
    suppressErrorToast?: boolean;
  },
): Promise<WorkspaceDocumentsPage> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const offset = options?.params?.offset ?? 0;
  const pageLimit = options?.params?.limit ?? DOCUMENTS_PAGE_LIMIT;

  return fetchWorkspaceDocumentPages(
    validWorkspaceId,
    offset,
    pageLimit,
    new Map(),
    options,
  );
};
