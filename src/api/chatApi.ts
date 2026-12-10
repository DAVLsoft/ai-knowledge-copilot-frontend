import { api } from "@/api/client";
import type {
  ChatHistoryMessage,
  ChatHistoryParams,
  ChatRequest,
  ChatResponse,
} from "@/types/chat";
import { requireChatId } from "@/utils/chatId";
import { requireWorkspaceId } from "@/utils/workspaceId";

export const queryWorkspace = async (
  workspaceId: string,
  request: ChatRequest,
): Promise<ChatResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const validChatId = requireChatId(request.chat_id);
  const { data } = await api.post<ChatResponse>(
    `/workspaces/${validWorkspaceId}/chat`,
    { ...request, chat_id: validChatId },
  );

  return data;
};

export const getChatHistory = async (
  workspaceId: string,
  params: ChatHistoryParams = {},
): Promise<ChatHistoryMessage[]> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.get<ChatHistoryMessage[]>(
    `/workspaces/${validWorkspaceId}/chat/history`,
    { params },
  );

  return data;
};

export const clearChatHistory = async (workspaceId: string): Promise<void> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  await api.delete(`/workspaces/${validWorkspaceId}/chat/history`);
};
