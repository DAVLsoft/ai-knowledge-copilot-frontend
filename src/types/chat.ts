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
