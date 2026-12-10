import type { ChatSession } from "@/types/chat";

const MOCK_USER_ID = "00000000-0000-4000-8000-000000000001";
const sessionsByWorkspace = new Map<string, ChatSession[]>();

const storageKey = (workspaceId: string): string =>
  `ai-knowledge-copilot:mock-chat-sessions:${workspaceId}`;

const saveSessions = (workspaceId: string, sessions: ChatSession[]): void => {
  localStorage.setItem(storageKey(workspaceId), JSON.stringify(sessions));
  sessionsByWorkspace.set(workspaceId, sessions);
};

const isChatSession = (session: unknown): session is ChatSession =>
  typeof session === "object" &&
  session !== null &&
  "id" in session &&
  typeof session.id === "string" &&
  "workspace_id" in session &&
  typeof session.workspace_id === "string" &&
  "user_id" in session &&
  typeof session.user_id === "string" &&
  "title" in session &&
  typeof session.title === "string" &&
  "created_at" in session &&
  typeof session.created_at === "string" &&
  "updated_at" in session &&
  typeof session.updated_at === "string";

export const getMockChatSessions = (workspaceId: string): ChatSession[] => {
  const cachedSessions = sessionsByWorkspace.get(workspaceId);
  if (cachedSessions) return cachedSessions;

  const storedSessions = localStorage.getItem(storageKey(workspaceId));
  if (storedSessions === null) {
    sessionsByWorkspace.set(workspaceId, []);
    return [];
  }

  const parsedSessions: unknown = JSON.parse(storedSessions);
  if (!Array.isArray(parsedSessions) || !parsedSessions.every(isChatSession)) {
    throw new Error(
      `Stored mock chat sessions for workspace "${workspaceId}" are invalid.`,
    );
  }

  const sessions: ChatSession[] = parsedSessions;
  sessionsByWorkspace.set(workspaceId, sessions);
  return sessions;
};

export const createMockChatSession = (
  workspaceId: string,
  title: string | null,
): ChatSession => {
  const now = new Date().toISOString();
  const session: ChatSession = {
    id: crypto.randomUUID(),
    workspace_id: workspaceId,
    user_id: MOCK_USER_ID,
    title: title ?? "New Chat",
    created_at: now,
    updated_at: now,
  };
  saveSessions(workspaceId, [session, ...getMockChatSessions(workspaceId)]);

  return session;
};

export const findMockChatSession = (
  chatId: string,
): ChatSession | undefined => {
  const workspaceIds = new Set(sessionsByWorkspace.keys());
  const keyPrefix = "ai-knowledge-copilot:mock-chat-sessions:";
  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(keyPrefix)) {
      workspaceIds.add(key.slice(keyPrefix.length));
    }
  }

  for (const workspaceId of workspaceIds) {
    const session = getMockChatSessions(workspaceId).find(
      (item) => item.id === chatId,
    );
    if (session) return session;
  }

  return undefined;
};

export const updateMockChatSessionTitle = (
  chatId: string,
  title: string,
): ChatSession | undefined => {
  const session = findMockChatSession(chatId);
  if (!session) return undefined;

  const updatedSession = {
    ...session,
    title,
    updated_at: new Date().toISOString(),
  };
  saveSessions(
    session.workspace_id,
    getMockChatSessions(session.workspace_id).map((item) =>
      item.id === chatId ? updatedSession : item,
    ),
  );
  return updatedSession;
};

export const deleteMockChatSession = (chatId: string): boolean => {
  const session = findMockChatSession(chatId);
  if (!session) return false;

  saveSessions(
    session.workspace_id,
    getMockChatSessions(session.workspace_id).filter(
      (item) => item.id !== chatId,
    ),
  );
  return true;
};
