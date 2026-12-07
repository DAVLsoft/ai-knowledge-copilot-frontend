export const ROUTES = {
  home: "/",
  login: "/login",
  register: "/register",
  documents: "/workspace/documents",
  chat: "/workspace/chat",
  workspaceDocumentsPattern: "/workspaces/:workspaceId/documents",
  workspaceChatPattern: "/workspaces/:workspaceId/chat",
  workspaceDocuments: (workspaceId: string) =>
    `/workspaces/${workspaceId}/documents`,
  workspaceChat: (workspaceId: string) => `/workspaces/${workspaceId}/chat`,
} as const;
