export type DocumentStatus = "pending" | "processed" | "failed";

export interface WorkspaceDocument {
  id: string;
  workspace_id: string;
  filename: string;
  status: DocumentStatus;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}
