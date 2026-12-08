import { FileText } from "lucide-react";
import { Link } from "react-router-dom";

import { ROUTES } from "@/constants/routes";
import type { ChatCitation } from "@/types/chat";

interface ChatSourcesProps {
  citations: ChatCitation[];
  workspaceId: string;
}

const getCitationLink = (
  workspaceId: string,
  citation: ChatCitation,
): string => {
  const search = new URLSearchParams({ documentId: citation.document_id });
  if (citation.page_number && citation.page_number > 0) {
    search.set("page", String(citation.page_number));
  }

  return `${ROUTES.workspaceDocuments(workspaceId)}?${search.toString()}`;
};

export const ChatSources = ({ citations, workspaceId }: ChatSourcesProps) => (
  <ul className="flex flex-col">
    {citations.map((citation, index) => (
      <li
        key={`${citation.document_id}-${citation.chunk_index}-${index}`}
        className="flex flex-col gap-2 px-3 py-2"
      >
        <div className="flex items-center justify-between gap-1">
          <Link
            to={getCitationLink(workspaceId, citation)}
            className="inline-flex max-w-full items-center gap-1 truncate rounded-full bg-background px-2 py-0.75 text-xs font-medium transition-colors outline-none hover:bg-background/70 focus-visible:ring-2 focus-visible:ring-ring"
            title={`Open ${citation.filename}`}
          >
            <FileText
              aria-hidden="true"
              className="size-3 shrink-0 text-muted-foreground"
            />
            <span className="truncate">{citation.filename}</span>
          </Link>
          {citation.page_number && citation.page_number > 0 && (
            <Link
              to={getCitationLink(workspaceId, citation)}
              className="shrink-0 rounded-full bg-background px-3 py-0.75 text-xs font-medium transition-colors outline-none hover:bg-background/70 focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Open ${citation.filename}, page ${citation.page_number}`}
            >
              {citation.page_number} p.
            </Link>
          )}
        </div>
        <blockquote className="border-l border-muted-foreground/50 py-2.5 pl-2.5 text-sm leading-relaxed whitespace-pre-wrap text-foreground/80">
          “{citation.snippet}”
        </blockquote>
      </li>
    ))}
  </ul>
);
