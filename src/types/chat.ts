export interface ChatRequest {
  question: string;
  chat_id: string;
}

export interface ChatCitation {
  document_id: string;
  filename: string;
  chunk_index: number;
  page_number: number | null;
  snippet: string;
  score: number;
}

export interface ChatResponse {
  answer: string;
  citations?: ChatCitation[];
}

export interface ChatHistoryMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources: ChatCitation[];
  created_at: string;
}

export interface ChatHistoryParams {
  offset?: number;
  limit?: number;
}

export interface ChatSession {
  id: string;
  workspace_id: string;
  user_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface CreateChatSessionRequest {
  title?: string | null;
}

export type CreateChatSessionResponse = ChatSession;
export type ChatSessionsListResponse = ChatSession[];

export interface UpdateChatSessionTitleRequest {
  title: string;
}

export type UpdateChatSessionResponse = ChatSession;
