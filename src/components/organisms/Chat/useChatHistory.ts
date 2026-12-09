import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/api/apiError";
import { getChatHistory } from "@/api/chatApi";
import type { ChatCitation } from "@/types/chat";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
  isError?: boolean;
}

interface ChatState {
  workspaceId?: string;
  messages: ChatMessage[];
  historyError: string | null;
}

const getErrorMessage = (error: unknown): string =>
  error instanceof ApiError || error instanceof Error
    ? error.message
    : "Unable to load chat history. Please try again.";

export const useChatHistory = (workspaceId?: string) => {
  const [chatState, setChatState] = useState<ChatState>({
    messages: [],
    historyError: null,
  });
  const requestVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const currentRequestVersion = requestVersion.current + 1;
    requestVersion.current = currentRequestVersion;

    if (workspaceId) {
      getChatHistory(workspaceId)
        .then((history) => {
          if (!active || currentRequestVersion !== requestVersion.current) {
            return;
          }

          setChatState({
            workspaceId,
            messages: history.map((message) => ({
              id: `history-${message.id}`,
              role: message.role,
              content: message.content,
              citations: message.sources,
            })),
            historyError: null,
          });
        })
        .catch((error: unknown) => {
          if (!active || currentRequestVersion !== requestVersion.current) {
            return;
          }

          setChatState({
            workspaceId,
            messages: [],
            historyError: getErrorMessage(error),
          });
        });
    }

    return () => {
      active = false;
      if (requestVersion.current === currentRequestVersion) {
        requestVersion.current = currentRequestVersion + 1;
      }
    };
  }, [workspaceId]);

  const appendMessage = useCallback(
    (
      targetWorkspaceId: string,
      targetRequestVersion: number,
      message: ChatMessage,
    ) => {
      if (requestVersion.current !== targetRequestVersion) {
        return;
      }

      setChatState((current) =>
        current.workspaceId === targetWorkspaceId
          ? { ...current, messages: [...current.messages, message] }
          : current,
      );
    },
    [],
  );

  const getCurrentRequestVersion = useCallback(
    () => requestVersion.current,
    [],
  );

  return {
    messages: chatState.workspaceId === workspaceId ? chatState.messages : [],
    isHistoryLoading:
      Boolean(workspaceId) && chatState.workspaceId !== workspaceId,
    historyError:
      chatState.workspaceId === workspaceId ? chatState.historyError : null,
    appendMessage,
    getCurrentRequestVersion,
  };
};
