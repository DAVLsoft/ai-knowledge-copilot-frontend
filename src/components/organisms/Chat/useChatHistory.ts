import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";

import { ApiError } from "@/api/apiError";
import { getAllChatHistory } from "@/api/chatApi";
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
  chatId?: string;
  reloadAttempt: number;
  messages: ChatMessage[];
  historyError: string | null;
}

const getErrorMessage = (error: unknown): string =>
  error instanceof ApiError || error instanceof Error
    ? error.message
    : "Unable to load chat history. Please try again.";

export const useChatHistory = (workspaceId?: string, chatId?: string) => {
  const [reloadAttempt, setReloadAttempt] = useState(0);
  const [chatState, setChatState] = useState<ChatState>({
    reloadAttempt: 0,
    messages: [],
    historyError: null,
  });
  const requestVersion = useRef(0);
  const promotedChatRef = useRef<{
    workspaceId: string;
    chatId: string;
  } | null>(null);

  useEffect(() => {
    if (
      workspaceId &&
      chatId &&
      promotedChatRef.current?.workspaceId === workspaceId &&
      promotedChatRef.current.chatId === chatId
    ) {
      promotedChatRef.current = null;
      return undefined;
    }

    let active = true;
    const controller = new AbortController();
    const currentRequestVersion = requestVersion.current + 1;
    requestVersion.current = currentRequestVersion;

    if (workspaceId && chatId) {
      getAllChatHistory(workspaceId, controller.signal)
        .then((history) => {
          if (
            !active ||
            controller.signal.aborted ||
            currentRequestVersion !== requestVersion.current
          ) {
            return;
          }

          setChatState({
            workspaceId,
            chatId,
            reloadAttempt,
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
          if (
            !active ||
            controller.signal.aborted ||
            axios.isCancel(error) ||
            currentRequestVersion !== requestVersion.current
          ) {
            return;
          }

          setChatState({
            workspaceId,
            chatId,
            reloadAttempt,
            messages: [],
            historyError: getErrorMessage(error),
          });
        });
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [chatId, reloadAttempt, workspaceId]);

  const promoteDraftToChatId = useCallback(
    (
      targetWorkspaceId: string,
      newChatId: string,
      targetRequestVersion: number,
    ): boolean => {
      if (requestVersion.current !== targetRequestVersion) {
        return false;
      }

      promotedChatRef.current = {
        workspaceId: targetWorkspaceId,
        chatId: newChatId,
      };

      setChatState((current) => ({
        workspaceId: targetWorkspaceId,
        chatId: newChatId,
        reloadAttempt,
        messages:
          current.workspaceId === targetWorkspaceId &&
          current.chatId === undefined
            ? current.messages
            : [],
        historyError: null,
      }));

      return true;
    },
    [reloadAttempt],
  );

  const appendMessage = useCallback(
    (
      targetWorkspaceId: string,
      targetChatId: string | undefined,
      targetRequestVersion: number,
      message: ChatMessage,
    ) => {
      if (requestVersion.current !== targetRequestVersion) {
        return;
      }

      setChatState((current) => {
        if (
          current.workspaceId === targetWorkspaceId &&
          current.chatId === targetChatId
        ) {
          return {
            ...current,
            messages: [...current.messages, message],
            historyError: null,
          };
        }

        if (targetChatId === undefined) {
          return {
            workspaceId: targetWorkspaceId,
            chatId: undefined,
            reloadAttempt: current.reloadAttempt,
            messages: [message],
            historyError: null,
          };
        }

        return current;
      });
    },
    [],
  );

  const retryHistory = useCallback(() => {
    setReloadAttempt((attempt) => attempt + 1);
  }, []);

  const getCurrentRequestVersion = useCallback(
    () => requestVersion.current,
    [],
  );

  const isMatchingScope =
    chatState.workspaceId === workspaceId &&
    chatState.chatId === chatId &&
    (chatId === undefined || chatState.reloadAttempt === reloadAttempt);

  return {
    messages: isMatchingScope ? chatState.messages : [],
    isHistoryLoading: Boolean(workspaceId && chatId) && !isMatchingScope,
    historyError: isMatchingScope ? chatState.historyError : null,
    appendMessage,
    promoteDraftToChatId,
    retryHistory,
    getCurrentRequestVersion,
  };
};
