import { api } from "@/api/client";
import type { ChatRequest, ChatResponse } from "@/types/chat";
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
