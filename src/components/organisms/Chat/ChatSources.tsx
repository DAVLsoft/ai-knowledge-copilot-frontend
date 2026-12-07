import { ChevronDown, FileText } from "lucide-react";
import { Link } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
  <Collapsible className="mt-1 rounded-lg border bg-background/70">
    <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <span>Sources ({citations.length})</span>
      <ChevronDown
        aria-hidden="true"
        className="size-4 shrink-0 transition-transform"
      />
    </CollapsibleTrigger>
    <CollapsibleContent className="border-t px-3 py-2">
      <ul className="flex flex-col gap-2">
        {citations.map((citation, index) => (
          <li key={`${citation.document_id}-${citation.chunk_index}-${index}`}>
            <Link
              to={getCitationLink(workspaceId, citation)}
              className="flex gap-2 rounded-md p-2 text-sm transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <FileText
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              <span className="min-w-0">
                <span className="block font-medium">
                  {citation.filename}
                  {citation.page_number && citation.page_number > 0 && (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      · Page {citation.page_number}
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-xs leading-relaxed whitespace-pre-wrap text-muted-foreground">
                  {citation.snippet}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </CollapsibleContent>
  </Collapsible>
);
