export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  workspaces: "/workspaces",
  workspaceDocumentsPattern: "/workspaces/:workspaceId/documents",
  workspaceDocuments: (workspaceId: string) =>
    `/workspaces/${workspaceId}/documents`,
} as const;
