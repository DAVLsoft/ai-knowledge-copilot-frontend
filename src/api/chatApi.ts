import { api } from "@/api/client";
import type {
  ChatHistoryMessage,
  ChatHistoryParams,
  ChatRequest,
  ChatResponse,
} from "@/types/chat";
import { requireChatId } from "@/utils/chatId";
import { requireWorkspaceId } from "@/utils/workspaceId";

const CHAT_QUERY_TIMEOUT_MS = 120_000;
const CHAT_HISTORY_PAGE_LIMIT = 100;

export const queryWorkspace = async (
  workspaceId: string,
  request: ChatRequest,
  signal?: AbortSignal,
): Promise<ChatResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const validChatId = requireChatId(request.chat_id);
  const { data } = await api.post<ChatResponse>(
    `/workspaces/${validWorkspaceId}/chat`,
    { ...request, chat_id: validChatId },
    {
      timeout: CHAT_QUERY_TIMEOUT_MS,
      signal,
      suppressErrorToast: true,
    },
  );

  return data;
};

export const getChatHistory = async (
  workspaceId: string,
  params: ChatHistoryParams = {},
  signal?: AbortSignal,
): Promise<ChatHistoryMessage[]> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.get<ChatHistoryMessage[]>(
    `/workspaces/${validWorkspaceId}/chat/history`,
    { params, signal, suppressErrorToast: true },
  );

  return data;
};

const fetchChatHistoryPages = async (
  workspaceId: string,
  offset: number,
  accumulated: ChatHistoryMessage[],
  signal?: AbortSignal,
): Promise<ChatHistoryMessage[]> => {
  const page = await getChatHistory(
    workspaceId,
    { limit: CHAT_HISTORY_PAGE_LIMIT, offset },
    signal,
  );
  const nextMessages = [...accumulated, ...page];

  if (page.length < CHAT_HISTORY_PAGE_LIMIT) {
    return nextMessages;
  }

  return fetchChatHistoryPages(
    workspaceId,
    offset + page.length,
    nextMessages,
    signal,
  );
};

export const getAllChatHistory = async (
  workspaceId: string,
  signal?: AbortSignal,
): Promise<ChatHistoryMessage[]> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  return fetchChatHistoryPages(validWorkspaceId, 0, [], signal);
};

export const clearChatHistory = async (workspaceId: string): Promise<void> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  await api.delete(`/workspaces/${validWorkspaceId}/chat/history`);
};
