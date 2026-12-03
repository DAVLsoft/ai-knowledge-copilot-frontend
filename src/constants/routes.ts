export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  documents: "/workspace/documents",
  workspaceDocumentsPattern: "/workspaces/:workspaceId/documents",
  workspaceDocuments: (workspaceId: string) =>
    `/workspaces/${workspaceId}/documents`,
} as const;
