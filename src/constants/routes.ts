export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  documents: "/workspace/documents",
  chat: "/workspace/chat",
  workspaceDocumentsPattern: "/workspaces/:workspaceId/documents",
  workspaceDocuments: (workspaceId: string) =>
    `/workspaces/${workspaceId}/documents`,
} as const;
