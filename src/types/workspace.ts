export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceListResponse {
  total: number;
  limit: number;
  offset: number;
  items: Workspace[];
}
