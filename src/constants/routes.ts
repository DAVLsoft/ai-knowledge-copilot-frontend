export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  workspaces: "/workspaces",
  workspacePattern: "/workspaces/:workspaceId",
  workspaceDocumentsPattern: "/workspaces/:workspaceId/documents",
  workspaceChatPattern: "/workspaces/:workspaceId/chat",
  workspaceDocuments: (workspaceId: string) =>
    `/workspaces/${workspaceId}/documents`,
  workspaceChat: (workspaceId: string) => `/workspaces/${workspaceId}/chat`,
  workspaceDefault: (workspace: { id: string; documents_count: number }) =>
    workspace.documents_count > 0
      ? `/workspaces/${workspace.id}/chat`
      : `/workspaces/${workspace.id}/documents`,
} as const;
