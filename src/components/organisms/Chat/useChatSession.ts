import { useCallback, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import { useChatStore } from "@/stores/chatStore";

const EMPTY_SESSIONS: never[] = [];

export const useChatSession = (workspaceId?: string) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedChatId = searchParams.get("chatId");
  const isNewChat = requestedChatId === null;

  const workspaceEntry = useChatStore((state) =>
    workspaceId ? state.sessionsByWorkspace[workspaceId] : undefined,
  );

  useEffect(() => {
    if (!workspaceId) return;

    useChatStore
      .getState()
      .fetchSessions(workspaceId)
      .catch(() => undefined);
  }, [workspaceId]);

  const sessions = workspaceEntry?.sessions ?? EMPTY_SESSIONS;
  const selectedSession =
    requestedChatId === null
      ? undefined
      : sessions.find((session) => session.id === requestedChatId);
  const selectedChatId = selectedSession?.id;

  const isSessionLoading = Boolean(
    workspaceId &&
    !isNewChat &&
    (!workspaceEntry || workspaceEntry.status === "loading"),
  );

  let sessionError: string | null = null;
  let canRetrySession = false;
  if (workspaceId && !isNewChat && !isSessionLoading) {
    if (workspaceEntry?.status === "error") {
      sessionError = workspaceEntry.error;
      canRetrySession = true;
    } else if (!selectedSession) {
      sessionError = "That chat session was not found in this workspace.";
    }
  }

  const retryFetchSessions = useCallback(() => {
    if (!workspaceId) return;

    useChatStore
      .getState()
      .fetchSessions(workspaceId, { force: true })
      .catch(() => undefined);
  }, [workspaceId]);

  const selectChatSession = useCallback(
    (chatId: string, options?: { replace?: boolean }) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.set("chatId", chatId);
          return next;
        },
        { replace: options?.replace },
      );
    },
    [setSearchParams],
  );

  const clearSelectedChatSession = useCallback(() => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("chatId");
      return next;
    });
  }, [setSearchParams]);

  return {
    sessions,
    selectedSession,
    selectedChatId,
    isNewChat,
    isSessionLoading,
    sessionError,
    canRetrySession,
    retryFetchSessions,
    selectChatSession,
    clearSelectedChatSession,
  };
};
