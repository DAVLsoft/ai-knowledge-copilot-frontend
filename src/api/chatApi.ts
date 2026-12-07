import { api } from "@/api/client";
import type { ChatRequest, ChatResponse } from "@/types/chat";

export const queryWorkspace = async (
  workspaceId: string,
  question: string,
): Promise<ChatResponse> => {
  const { data } = await api.post<ChatResponse>(
    `/workspaces/${workspaceId}/chat`,
    { question } satisfies ChatRequest,
  );

  return data;
};
