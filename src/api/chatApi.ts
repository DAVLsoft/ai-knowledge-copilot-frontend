import { api } from "@/api/client";
import type {
  ChatHistoryMessage,
  ChatRequest,
  ChatResponse,
} from "@/types/chat";
import { requireWorkspaceId } from "@/utils/workspaceId";

export const queryWorkspace = async (
  workspaceId: string,
  question: string,
): Promise<ChatResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.post<ChatResponse>(
    `/workspaces/${validWorkspaceId}/chat`,
    { question } satisfies ChatRequest,
  );

  return data;
};

export const getChatHistory = async (
  workspaceId: string,
  offset = 0,
  limit = 50,
): Promise<ChatHistoryMessage[]> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.get<ChatHistoryMessage[]>(
    `/workspaces/${validWorkspaceId}/chat/history`,
    { params: { offset, limit } },
  );

  return data;
};

export const clearChatHistory = async (workspaceId: string): Promise<void> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  await api.delete(`/workspaces/${validWorkspaceId}/chat/history`);
};
