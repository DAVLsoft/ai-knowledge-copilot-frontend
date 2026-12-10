export type WorkspacesResponse = {
  total: number;
  limit: number;
  offset: number;
  items: Workspace[];
};

export type WorkspacesQueryParams = {
  limit?: number;
  offset?: number;
  search?: string;
  sort_by?: "name" | "created_at" | "updated_at";
  sort_order?: "asc" | "desc";
};

export type Workspace = {
  id: string;
  name: string;
  owner_id: string;
  documents_count: number;
  created_at: string;
  updated_at: string;
};

export type WorkspaceMutationResponse = Omit<Workspace, "documents_count">;
