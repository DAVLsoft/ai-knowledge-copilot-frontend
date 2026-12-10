import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface ChatEmptyStateProps {
  isHistoryLoading: boolean;
  isSessionLoading: boolean;
  historyError: string | null;
  sessionError: string | null;
  canRetrySession: boolean;
  onRetryHistory: () => void;
  onRetrySession: () => void;
}

export const ChatEmptyState = ({
  isHistoryLoading,
  isSessionLoading,
  historyError,
  sessionError,
  canRetrySession,
  onRetryHistory,
  onRetrySession,
}: ChatEmptyStateProps) => {
  if (isHistoryLoading) {
    return (
      <div
        className="mb-9 flex items-center gap-2 text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <Spinner className="size-4" />
        Loading chat history...
      </div>
    );
  }

  return (
    <div className="mb-9 flex flex-col items-center gap-3">
      {historyError && (
        <div className="flex flex-col items-center gap-2 text-center">
          <p role="alert" className="text-sm text-destructive">
            {historyError}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onRetryHistory}
          >
            Retry
          </Button>
        </div>
      )}
      {sessionError && (
        <div className="flex flex-col items-center gap-2 text-center">
          <p role="alert" className="text-sm text-destructive">
            {sessionError}
          </p>
          {canRetrySession && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={onRetrySession}
            >
              Retry
            </Button>
          )}
        </div>
      )}
      {isSessionLoading && (
        <div
          className="flex items-center gap-2 text-sm text-muted-foreground"
          role="status"
        >
          <Spinner className="size-4" />
          Loading chat session...
        </div>
      )}
      <div className="flex size-10 items-center justify-center rounded-lg bg-background">
        <Search className="size-4" aria-hidden="true" />
      </div>
      <h2 className="text-center text-xl font-medium">
        What do you want to find out?
      </h2>
    </div>
  );
};
