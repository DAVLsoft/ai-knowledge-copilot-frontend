import { api } from "@/api/client";
import type {
  ChatSession,
  ChatSessionsListResponse,
  CreateChatSessionRequest,
  CreateChatSessionResponse,
  UpdateChatSessionTitleRequest,
  UpdateChatSessionResponse,
} from "@/types/chat";
import { requireChatId } from "@/utils/chatId";
import { requireWorkspaceId } from "@/utils/workspaceId";

export const createChatSession = async (
  workspaceId: string,
  data: CreateChatSessionRequest = {},
): Promise<CreateChatSessionResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data: session } = await api.post<ChatSession>(
    `/workspaces/${validWorkspaceId}/chats`,
    data,
    { suppressErrorToast: true },
  );

  return session;
};

export const getChatSessions = async (
  workspaceId: string,
): Promise<ChatSessionsListResponse> => {
  const validWorkspaceId = requireWorkspaceId(workspaceId);
  const { data } = await api.get<ChatSessionsListResponse>(
    `/workspaces/${validWorkspaceId}/chats`,
    { suppressErrorToast: true },
  );

  return data;
};

export const updateChatSessionTitle = async (
  chatId: string,
  data: UpdateChatSessionTitleRequest,
): Promise<UpdateChatSessionResponse> => {
  const validChatId = requireChatId(chatId);
  const { data: session } = await api.patch<ChatSession>(
    `/chats/${validChatId}`,
    data,
  );

  return session;
};

export const deleteChatSession = async (chatId: string): Promise<void> => {
  const validChatId = requireChatId(chatId);
  await api.delete(`/chats/${validChatId}`);
};
