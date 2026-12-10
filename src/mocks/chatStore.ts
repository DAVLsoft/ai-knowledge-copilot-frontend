import { DEMO_MESSAGES } from "@/components/organisms/Chat/chatDemoData";
import type { ChatCitation } from "@/types/chat";

export interface MockChatHistoryItem {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources: ChatCitation[];
  created_at: string;
}

const histories = new Map<string, MockChatHistoryItem[]>();
const storageKey = (workspaceId: string): string =>
  `ai-knowledge-copilot:mock-chat-history:${workspaceId}`;

const isMockChatHistoryItem = (item: unknown): item is MockChatHistoryItem =>
  typeof item === "object" &&
  item !== null &&
  "id" in item &&
  typeof item.id === "number" &&
  "role" in item &&
  (item.role === "user" || item.role === "assistant") &&
  "content" in item &&
  typeof item.content === "string" &&
  "sources" in item &&
  Array.isArray(item.sources) &&
  "created_at" in item &&
  typeof item.created_at === "string";

const isMockChatHistory = (value: unknown): value is MockChatHistoryItem[] =>
  Array.isArray(value) && value.every(isMockChatHistoryItem);

const saveHistory = (
  workspaceId: string,
  history: MockChatHistoryItem[],
): void => {
  localStorage.setItem(storageKey(workspaceId), JSON.stringify(history));
  histories.set(workspaceId, history);
};

const createDemoHistory = (): MockChatHistoryItem[] => {
  const firstTimestamp = Date.now();

  return DEMO_MESSAGES.map((message, index) => ({
    id: index + 1,
    role: message.role,
    content: message.content,
    sources: message.citations ?? [],
    created_at: new Date(firstTimestamp + index).toISOString(),
  }));
};

export const getMockChatHistory = (
  workspaceId: string,
): MockChatHistoryItem[] => {
  const cachedHistory = histories.get(workspaceId);
  if (cachedHistory) {
    return cachedHistory;
  }

  const storedHistory = localStorage.getItem(storageKey(workspaceId));
  let history: MockChatHistoryItem[];
  if (storedHistory === null) {
    history = createDemoHistory();
    saveHistory(workspaceId, history);
  } else {
    const parsedHistory: unknown = JSON.parse(storedHistory);
    if (!isMockChatHistory(parsedHistory)) {
      throw new Error(
        `Stored mock chat history for workspace "${workspaceId}" is invalid.`,
      );
    }

    history = parsedHistory;
    histories.set(workspaceId, history);
  }

  return history;
};

export const addMockChatExchange = (
  workspaceId: string,
  question: string,
  answer: string,
  citations: ChatCitation[],
): void => {
  const history = getMockChatHistory(workspaceId);
  const nextId = history.reduce((id, message) => Math.max(id, message.id), 0);
  const lastTimestamp = history.reduce(
    (timestamp, message) => Math.max(timestamp, Date.parse(message.created_at)),
    0,
  );
  const timestamp = Math.max(Date.now(), lastTimestamp + 1);

  saveHistory(workspaceId, [
    ...history,
    {
      id: nextId + 1,
      role: "user",
      content: question,
      sources: [],
      created_at: new Date(timestamp).toISOString(),
    },
    {
      id: nextId + 2,
      role: "assistant",
      content: answer,
      sources: citations,
      created_at: new Date(timestamp + 1).toISOString(),
    },
  ]);
};

export const clearMockChatHistory = (workspaceId: string): void => {
  saveHistory(workspaceId, []);
};
