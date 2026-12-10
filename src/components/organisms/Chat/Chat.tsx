import { NotebookPen } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";

import { queryWorkspace } from "@/api/chatApi";
import { ChatComposer } from "@/components/organisms/Chat/ChatComposer";
import { ChatEmptyState } from "@/components/organisms/Chat/ChatEmptyState";
import { ChatMessageItem } from "@/components/organisms/Chat/ChatMessageItem";
import {
  useChatHistory,
  type ChatMessage,
} from "@/components/organisms/Chat/useChatHistory";
import { useChatSession } from "@/components/organisms/Chat/useChatSession";
import { Button } from "@/components/ui/button";
import { Message, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Spinner } from "@/components/ui/spinner";
import { useChatStore } from "@/stores/chatStore";

interface ChatViewProps {
  workspaceId?: string;
}

const getPendingChatKey = (workspaceId: string, chatId?: string): string =>
  `${workspaceId}:${chatId ?? "draft"}`;

export const Chat = ({ workspaceId }: ChatViewProps) => {
  const [question, setQuestion] = useState("");
  const [pendingChatKeys, setPendingChatKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const pendingKeysRef = useRef<Set<string>>(new Set());
  const {
    selectedSession,
    selectedChatId,
    isNewChat,
    isSessionLoading,
    sessionError,
    canRetrySession,
    retryFetchSessions,
    selectChatSession,
  } = useChatSession(workspaceId);
  const {
    messages,
    isHistoryLoading,
    historyError,
    appendMessage,
    promoteDraftToChatId,
    retryHistory,
    getCurrentRequestVersion,
  } = useChatHistory(workspaceId, selectedChatId);
  const currentChatKey = workspaceId
    ? getPendingChatKey(workspaceId, selectedChatId)
    : undefined;
  const isLoading =
    currentChatKey !== undefined && pendingChatKeys.has(currentChatKey);
  const isComposerDisabled =
    !workspaceId ||
    (!isNewChat && !selectedChatId) ||
    isLoading ||
    isSessionLoading ||
    isHistoryLoading ||
    Boolean(sessionError);

  const addPendingKey = (key: string) => {
    pendingKeysRef.current.add(key);
    setPendingChatKeys(new Set(pendingKeysRef.current));
  };

  const replacePendingKey = (oldKey: string, nextKey: string) => {
    pendingKeysRef.current.delete(oldKey);
    pendingKeysRef.current.add(nextKey);
    setPendingChatKeys(new Set(pendingKeysRef.current));
  };

  const removePendingKey = (key: string) => {
    pendingKeysRef.current.delete(key);
    setPendingChatKeys(new Set(pendingKeysRef.current));
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!workspaceId || isComposerDisabled || !trimmedQuestion) {
      return;
    }

    const targetWorkspaceId = workspaceId;
    const requestVersion = getCurrentRequestVersion();
    let activeChatId = selectedChatId;
    let activePendingKey = getPendingChatKey(targetWorkspaceId, activeChatId);

    if (pendingKeysRef.current.has(activePendingKey)) {
      return;
    }

    addPendingKey(activePendingKey);

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
    };

    appendMessage(targetWorkspaceId, activeChatId, requestVersion, userMessage);
    setQuestion("");

    try {
      if (!activeChatId) {
        const createdSession = await useChatStore
          .getState()
          .createSession(targetWorkspaceId);
        activeChatId = createdSession.id;

        const promotedPendingKey = getPendingChatKey(
          targetWorkspaceId,
          activeChatId,
        );
        replacePendingKey(activePendingKey, promotedPendingKey);
        activePendingKey = promotedPendingKey;

        if (
          promoteDraftToChatId(targetWorkspaceId, activeChatId, requestVersion)
        ) {
          selectChatSession(activeChatId, { replace: true });
        }
      }

      const response = await queryWorkspace(targetWorkspaceId, {
        question: trimmedQuestion,
        chat_id: activeChatId,
      });

      useChatStore
        .getState()
        .fetchSessions(targetWorkspaceId, { force: true })
        .catch(() => undefined);

      appendMessage(targetWorkspaceId, activeChatId, requestVersion, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
        citations: response.citations,
      });
    } catch (error: unknown) {
      appendMessage(targetWorkspaceId, activeChatId, requestVersion, {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "Unable to get an answer. Please try again.",
        isError: true,
      });
    } finally {
      removePendingKey(activePendingKey);
    }
  };

  const handleComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const composer = (
    <ChatComposer
      question={question}
      onQuestionChange={setQuestion}
      onSubmit={handleSubmit}
      onKeyDown={handleComposerKeyDown}
      sending={isLoading}
      disabled={isComposerDisabled}
    />
  );

  if (!workspaceId) {
    return (
      <section className="flex h-full min-h-0 flex-col overflow-hidden bg-muted main:bg-transparent">
        <header className="border-b bg-background px-6 py-4">
          <h1 className="text-2xl font-semibold tracking-tight">New Chat</h1>
        </header>
        <div className="flex flex-1 items-center justify-center px-6">
          <p
            role="status"
            className="text-center text-sm text-muted-foreground"
          >
            Select a workspace to start a chat.
          </p>
        </div>
      </section>
    );
  }

  const headerTitle = selectedSession?.title ?? "New Chat";

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden bg-muted main:bg-transparent">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <h1 className="max-w-xl truncate text-2xl font-semibold tracking-tight">
          {headerTitle}
        </h1>
        <Button type="button" className="gap-1.5 rounded-lg" variant="outline">
          <NotebookPen aria-hidden="true" />
          Notes
        </Button>
      </header>
      <div className="flex min-h-0 w-full flex-1 flex-col">
        {messages.length === 0 ? (
          <div className="mx-auto flex w-full max-w-140 flex-1 flex-col items-center justify-center px-4 pb-10 sm:px-0">
            <ChatEmptyState
              isHistoryLoading={isHistoryLoading}
              isSessionLoading={isSessionLoading}
              historyError={historyError}
              sessionError={sessionError}
              canRetrySession={canRetrySession}
              onRetryHistory={retryHistory}
              onRetrySession={retryFetchSessions}
            />
            <div className="w-full">{composer}</div>
          </div>
        ) : (
          <>
            <MessageScrollerProvider autoScroll>
              <MessageScroller className="min-h-0 flex-1">
                <MessageScrollerViewport>
                  <MessageScrollerContent className="mx-auto w-full max-w-140 gap-6 px-4 py-5 sm:px-0">
                    {messages.map((message, index) => (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={
                          !isLoading && index === messages.length - 1
                        }
                      >
                        <ChatMessageItem
                          message={message}
                          workspaceId={workspaceId}
                        />
                      </MessageScrollerItem>
                    ))}

                    {isLoading && (
                      <MessageScrollerItem
                        messageId="assistant-loading"
                        scrollAnchor
                      >
                        <Message>
                          <MessageContent>
                            <div
                              className="flex items-center gap-2 text-sm text-muted-foreground"
                              role="status"
                              aria-live="polite"
                            >
                              <Spinner className="size-4" />
                              Searching...
                            </div>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    )}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
            <div className="mx-auto w-full max-w-140 shrink-0 px-4 pt-3 pb-10 sm:px-0">
              {composer}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
