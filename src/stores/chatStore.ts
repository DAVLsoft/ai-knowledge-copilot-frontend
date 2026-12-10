import { create } from "zustand";

import { ApiError } from "@/api/apiError";
import { createChatSession, getChatSessions } from "@/api/chatsApi";
import type { ChatSession } from "@/types/chat";

export type ChatSessionsStatus = "loading" | "ready" | "error";

export type WorkspaceChatSessionsState = {
  sessions: ChatSession[];
  status: ChatSessionsStatus;
  error: string | null;
};

type ChatState = {
  sessionsByWorkspace: Partial<Record<string, WorkspaceChatSessionsState>>;
  fetchSessions: (
    workspaceId: string,
    options?: { force?: boolean },
  ) => Promise<ChatSession[]>;
  createSession: (
    workspaceId: string,
    title?: string | null,
  ) => Promise<ChatSession>;
  removeWorkspace: (workspaceId: string) => void;
  reset: () => void;
};

const inFlightSessionRequests = new Map<string, Promise<ChatSession[]>>();
const workspaceVersions = new Map<string, number>();
let storeVersion = 0;

const bumpWorkspaceVersion = (workspaceId: string): number => {
  const nextVersion = (workspaceVersions.get(workspaceId) ?? 0) + 1;
  workspaceVersions.set(workspaceId, nextVersion);
  return nextVersion;
};

const isCurrentWorkspaceRequest = (
  workspaceId: string,
  requestStoreVersion: number,
  requestWorkspaceVersion: number,
): boolean =>
  requestStoreVersion === storeVersion &&
  workspaceVersions.get(workspaceId) === requestWorkspaceVersion;

const sortSessionsByUpdatedAt = (sessions: ChatSession[]): ChatSession[] =>
  sessions.toSorted(
    (first, second) =>
      Date.parse(second.updated_at) - Date.parse(first.updated_at),
  );

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof ApiError || error instanceof Error
    ? error.message
    : fallback;

export const useChatStore = create<ChatState>((set, get) => ({
  sessionsByWorkspace: {},

  fetchSessions: async (workspaceId, options) => {
    const force = options?.force ?? false;
    const existingEntry = get().sessionsByWorkspace[workspaceId];

    if (!force && existingEntry?.status === "ready") {
      return existingEntry.sessions;
    }

    const inFlightRequest = inFlightSessionRequests.get(workspaceId);
    if (!force && inFlightRequest) {
      return inFlightRequest;
    }

    const requestStoreVersion = storeVersion;
    const requestWorkspaceVersion = bumpWorkspaceVersion(workspaceId);

    if (!existingEntry || existingEntry.status === "error") {
      set((state) => ({
        sessionsByWorkspace: {
          ...state.sessionsByWorkspace,
          [workspaceId]: {
            sessions: existingEntry?.sessions ?? [],
            status: "loading",
            error: null,
          },
        },
      }));
    }

    const request = getChatSessions(workspaceId)
      .then((sessions) => {
        const sortedSessions = sortSessionsByUpdatedAt(sessions);

        if (
          isCurrentWorkspaceRequest(
            workspaceId,
            requestStoreVersion,
            requestWorkspaceVersion,
          )
        ) {
          set((state) => ({
            sessionsByWorkspace: {
              ...state.sessionsByWorkspace,
              [workspaceId]: {
                sessions: sortedSessions,
                status: "ready",
                error: null,
              },
            },
          }));
        }

        return sortedSessions;
      })
      .catch((error: unknown) => {
        if (
          isCurrentWorkspaceRequest(
            workspaceId,
            requestStoreVersion,
            requestWorkspaceVersion,
          )
        ) {
          set((state) => {
            const currentEntry = state.sessionsByWorkspace[workspaceId];
            return {
              sessionsByWorkspace: {
                ...state.sessionsByWorkspace,
                [workspaceId]: {
                  sessions: currentEntry?.sessions ?? [],
                  status: "error",
                  error: getErrorMessage(
                    error,
                    "Unable to load chat sessions.",
                  ),
                },
              },
            };
          });
        }

        throw error;
      })
      .finally(() => {
        if (inFlightSessionRequests.get(workspaceId) === request) {
          inFlightSessionRequests.delete(workspaceId);
        }
      });

    inFlightSessionRequests.set(workspaceId, request);
    return request;
  },

  createSession: async (workspaceId, title = null) => {
    const requestStoreVersion = storeVersion;
    const createdSession = await createChatSession(workspaceId, { title });

    if (requestStoreVersion === storeVersion) {
      // Invalidate any earlier in-flight fetchSessions so it cannot overwrite the newly created session.
      bumpWorkspaceVersion(workspaceId);
      set((state) => {
        const currentSessions =
          state.sessionsByWorkspace[workspaceId]?.sessions ?? [];
        const deduplicatedSessions = [
          createdSession,
          ...currentSessions.filter(
            (session) => session.id !== createdSession.id,
          ),
        ];

        return {
          sessionsByWorkspace: {
            ...state.sessionsByWorkspace,
            [workspaceId]: {
              sessions: sortSessionsByUpdatedAt(deduplicatedSessions),
              status: "ready",
              error: null,
            },
          },
        };
      });
    }

    return createdSession;
  },

  removeWorkspace: (workspaceId) => {
    bumpWorkspaceVersion(workspaceId);
    inFlightSessionRequests.delete(workspaceId);
    set((state) => {
      const nextEntries = Object.fromEntries(
        Object.entries(state.sessionsByWorkspace).filter(
          ([key]) => key !== workspaceId,
        ),
      );
      return { sessionsByWorkspace: nextEntries };
    });
  },

  reset: () => {
    storeVersion += 1;
    workspaceVersions.clear();
    inFlightSessionRequests.clear();
    set({ sessionsByWorkspace: {} });
  },
}));
