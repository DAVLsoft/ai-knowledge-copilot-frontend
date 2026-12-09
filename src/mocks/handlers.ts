import { delay, http, HttpResponse } from "msw";

import { apiBaseURL } from "@/api/authRefresh";
import { DEMO_MESSAGES } from "@/components/organisms/Chat/chatDemoData";
import {
  addMockChatExchange,
  clearMockChatHistory,
  getMockChatHistory,
} from "@/mocks/chatStore";
import type { ChatResponse } from "@/types/chat";

const apiOriginAndPath = new URL(apiBaseURL, window.location.origin)
  .toString()
  .replace(/\/$/u, "");
const configuredDelay = Number(import.meta.env.VITE_MOCK_API_DELAY_MS ?? 1000);
const mockResponseDelay = Number.isFinite(configuredDelay)
  ? Math.max(0, configuredDelay)
  : 500;
const mockCitations =
  DEMO_MESSAGES.find(
    (message) => message.role === "assistant" && message.citations,
  )?.citations ?? [];

export const handlers = [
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
        limit < 0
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
        !body.question.trim()
      ) {
        return HttpResponse.json(
          { detail: "A non-empty question is required." },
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
