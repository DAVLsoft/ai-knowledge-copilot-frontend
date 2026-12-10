import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { createChatSession, getChatSessions } from "@/api/chatsApi";
import type { ChatSession } from "@/types/chat";

interface ChatSessionState {
  workspaceId?: string;
  sessions: ChatSession[];
  isLoading: boolean;
  error: string | null;
}

export const useChatSession = (workspaceId?: string) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedChatId = searchParams.get("chatId");
  const pendingCreation = useRef<{
    workspaceId: string;
    promise: Promise<ChatSession>;
  } | null>(null);
  const [sessionState, setSessionState] = useState<ChatSessionState>({
    sessions: [],
    isLoading: Boolean(workspaceId),
    error: null,
  });

  useEffect(() => {
    const active = { current: true };
    const isActive = () => active.current;

    if (!workspaceId) {
      return () => {
        active.current = false;
      };
    }

    getChatSessions(workspaceId)
      .then(async (sessions) => {
        if (!isActive()) return;

        if (requestedChatId === null) {
          const mostRecentSession = sessions
            .toSorted(
              (first, second) =>
                Date.parse(second.updated_at) - Date.parse(first.updated_at),
            )
            .at(0);

          if (mostRecentSession) {
            setSessionState({
              workspaceId,
              sessions,
              isLoading: false,
              error: null,
            });
            setSearchParams(
              (current) => {
                const next = new URLSearchParams(current);
                next.set("chatId", mostRecentSession.id);
                return next;
              },
              { replace: true },
            );
            return;
          }

          const creation =
            pendingCreation.current?.workspaceId === workspaceId
              ? pendingCreation.current
              : {
                  workspaceId,
                  promise: createChatSession(workspaceId, { title: null }),
                };
          pendingCreation.current = creation;

          const createdSession = await creation.promise.catch(
            (error: unknown) => {
              if (pendingCreation.current?.workspaceId === workspaceId) {
                pendingCreation.current = null;
              }
              throw error;
            },
          );
          if (!isActive()) return;

          setSessionState({
            workspaceId,
            sessions: [createdSession, ...sessions],
            isLoading: false,
            error: null,
          });
          setSearchParams(
            (current) => {
              const next = new URLSearchParams(current);
              next.set("chatId", createdSession.id);
              return next;
            },
            { replace: true },
          );
          window.dispatchEvent(
            new CustomEvent("app:chat-sessions-updated", {
              detail: { workspaceId },
            }),
          );
          return;
        }

        const selectedSession = sessions.find(
          (session) => session.id === requestedChatId,
        );
        if (!selectedSession) {
          setSessionState({
            workspaceId,
            sessions,
            isLoading: false,
            error: "That chat session was not found in this workspace.",
          });
          return;
        }

        setSessionState({
          workspaceId,
          sessions,
          isLoading: false,
          error: null,
        });
      })
      .catch((error: unknown) => {
        if (!isActive()) return;

        setSessionState({
          workspaceId,
          sessions: [],
          isLoading: false,
          error:
            error instanceof ApiError || error instanceof Error
              ? error.message
              : "Unable to load chat sessions.",
        });
      });

    return () => {
      active.current = false;
    };
  }, [requestedChatId, setSearchParams, workspaceId]);

  const sessions =
    sessionState.workspaceId === workspaceId ? sessionState.sessions : [];
  const selectedChatId =
    sessionState.workspaceId === workspaceId &&
    sessions.some((session) => session.id === requestedChatId)
      ? (requestedChatId ?? undefined)
      : undefined;

  const selectChatSession = (chatId: string) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set("chatId", chatId);
      return next;
    });
  };

  const clearSelectedChatSession = () => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.delete("chatId");
      return next;
    });
  };

  return {
    sessions,
    selectedChatId,
    isSessionLoading:
      Boolean(workspaceId) &&
      (sessionState.workspaceId !== workspaceId || sessionState.isLoading),
    sessionError:
      sessionState.workspaceId === workspaceId ? sessionState.error : null,
    selectChatSession,
    clearSelectedChatSession,
  };
};
