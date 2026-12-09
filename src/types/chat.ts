export interface ChatRequest {
  question: string;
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
  citations: ChatCitation[];
}

export interface ChatHistoryMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  sources: ChatCitation[];
  created_at: string;
}
