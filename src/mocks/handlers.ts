import { delay, http, HttpResponse } from "msw";

import { apiBaseURL } from "@/api/authRefresh";
import { DEMO_MESSAGES } from "@/components/organisms/Chat/chatDemoData";
import {
  addMockChatExchange,
  clearMockChatHistory,
  getMockChatHistory,
} from "@/mocks/chatStore";
import {
  createMockChatSession,
  deleteMockChatSession,
  findMockChatSession,
  getMockChatSessions,
  updateMockChatSessionTitle,
} from "@/mocks/sessionStore";
import type { ChatResponse } from "@/types/chat";

const apiOriginAndPath = new URL(apiBaseURL, window.location.origin)
  .toString()
  .replace(/\/$/u, "");
const configuredDelay = Number(import.meta.env.VITE_MOCK_API_DELAY_MS ?? 1000);
const mockResponseDelay = Number.isFinite(configuredDelay)
  ? Math.max(0, configuredDelay)
  : 1000;
const mockCitations =
  DEMO_MESSAGES.find(
    (message) => message.role === "assistant" && message.citations,
  )?.citations ?? [];
const chatIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;

export const handlers = [
  http.post(
    `${apiOriginAndPath}/workspaces/:workspace_id/chats`,
    async ({ params, request }) => {
      const workspaceId = params.workspace_id;
      if (typeof workspaceId !== "string" || !workspaceId) {
        return HttpResponse.json(
          { detail: "A workspace ID is required." },
          { status: 400 },
        );
      }

      const body: unknown = await request.json();
      if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return HttpResponse.json(
          { detail: "A JSON object is required." },
          { status: 422 },
        );
      }

      const title =
        "title" in body && typeof body.title === "string"
          ? body.title.trim()
          : null;
      if (
        title === "" ||
        ("title" in body &&
          body.title !== null &&
          typeof body.title !== "string")
      ) {
        return HttpResponse.json(
          { detail: "Title must be a non-empty string or null." },
          { status: 422 },
        );
      }

      const session = createMockChatSession(workspaceId, title);
      return HttpResponse.json(session, { status: 201 });
    },
  ),
  http.get(
    `${apiOriginAndPath}/workspaces/:workspace_id/chats`,
    ({ params }) => {
      const workspaceId = params.workspace_id;
      if (typeof workspaceId !== "string" || !workspaceId) {
        return HttpResponse.json(
          { detail: "A workspace ID is required." },
          { status: 400 },
        );
      }

      return HttpResponse.json(getMockChatSessions(workspaceId));
    },
  ),
  http.patch(
    `${apiOriginAndPath}/chats/:chat_id`,
    async ({ params, request }) => {
      const chatId = params.chat_id;
      if (typeof chatId !== "string" || !chatId) {
        return HttpResponse.json(
          { detail: "A chat ID is required." },
          { status: 400 },
        );
      }

      const body: unknown = await request.json();
      if (
        typeof body !== "object" ||
        body === null ||
        !("title" in body) ||
        typeof body.title !== "string" ||
        !body.title.trim()
      ) {
        return HttpResponse.json(
          { detail: "A non-empty title is required." },
          { status: 422 },
        );
      }

      const session = updateMockChatSessionTitle(chatId, body.title.trim());
      if (!session) {
        return HttpResponse.json(
          { detail: "Chat session not found." },
          { status: 404 },
        );
      }

      return HttpResponse.json(session);
    },
  ),
  http.delete(`${apiOriginAndPath}/chats/:chat_id`, ({ params }) => {
    const chatId = params.chat_id;
    if (typeof chatId !== "string" || !deleteMockChatSession(chatId)) {
      return HttpResponse.json(
        { detail: "Chat session not found." },
        { status: 404 },
      );
    }

    return new HttpResponse(null, { status: 204 });
  }),
  http.get(
    `${apiOriginAndPath}/workspaces/:workspace_id/chat/history`,
    ({ params, request }) => {
      const workspaceId = params.workspace_id;
      if (typeof workspaceId !== "string" || !workspaceId) {
        return HttpResponse.json(
          { detail: "A workspace ID is required." },
          { status: 400 },
        );
      }

      const url = new URL(request.url);
      const offset = Number(url.searchParams.get("offset") ?? 0);
      const limit = Number(url.searchParams.get("limit") ?? 50);
      if (
        !Number.isInteger(offset) ||
        offset < 0 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
      ) {
        return HttpResponse.json(
          { detail: "Offset and limit must be non-negative integers." },
          { status: 422 },
        );
      }

      const history = getMockChatHistory(workspaceId).toSorted(
        (first, second) =>
          Date.parse(first.created_at) - Date.parse(second.created_at),
      );
      return HttpResponse.json(history.slice(offset, offset + limit));
    },
  ),
  http.delete(
    `${apiOriginAndPath}/workspaces/:workspace_id/chat/history`,
    ({ params }) => {
      const workspaceId = params.workspace_id;
      if (typeof workspaceId !== "string" || !workspaceId) {
        return HttpResponse.json(
          { detail: "A workspace ID is required." },
          { status: 400 },
        );
      }

      clearMockChatHistory(workspaceId);
      return new HttpResponse(null, { status: 204 });
    },
  ),
  http.post(
    `${apiOriginAndPath}/workspaces/:workspace_id/chat`,
    async ({ params, request }) => {
      const body: unknown = await request.json();
      if (
        typeof body !== "object" ||
        body === null ||
        !("question" in body) ||
        typeof body.question !== "string" ||
        !body.question.trim() ||
        body.question.length > 4000 ||
        !("chat_id" in body) ||
        typeof body.chat_id !== "string" ||
        !chatIdPattern.test(body.chat_id)
      ) {
        return HttpResponse.json(
          {
            detail:
              "A question of 1 to 4000 characters and a valid chat_id UUID are required.",
          },
          { status: 422 },
        );
      }

      const workspaceId = params.workspace_id;
      if (typeof workspaceId !== "string" || !workspaceId) {
        return HttpResponse.json(
          { detail: "A workspace ID is required." },
          { status: 400 },
        );
      }

      const chatId = body.chat_id;
      const session = findMockChatSession(chatId);
      if (session?.workspace_id !== workspaceId) {
        return HttpResponse.json(
          { detail: "Chat session not found in this workspace." },
          { status: 404 },
        );
      }

      const question = body.question.trim();
      const answer =
        "I found relevant information in the workspace documents. Review the cited passages below for specific guidance, and open the source documents for additional context.";

      addMockChatExchange(workspaceId, question, answer, mockCitations);
      await delay(mockResponseDelay);

      const response: ChatResponse = {
        answer,
        citations: mockCitations,
      };

      return HttpResponse.json(response);
    },
  ),
];
