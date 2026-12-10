import { NotebookPen, Search } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";

import { queryWorkspace } from "@/api/chatApi";
import { AssistantMarkdown } from "@/components/organisms/Chat/AssistantMarkdown";
import { ChatComposer } from "@/components/organisms/Chat/ChatComposer";
import { ChatSources } from "@/components/organisms/Chat/ChatSources";
import {
  useChatHistory,
  type ChatMessage,
} from "@/components/organisms/Chat/useChatHistory";
import { useChatSession } from "@/components/organisms/Chat/useChatSession";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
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

interface ChatViewProps {
  workspaceId?: string;
}

export const Chat = ({ workspaceId }: ChatViewProps) => {
  const [question, setQuestion] = useState("");
  const [loadingWorkspaceId, setLoadingWorkspaceId] = useState<string>();
  const isRequestPending = useRef(false);
  const { selectedChatId, isSessionLoading, sessionError } =
    useChatSession(workspaceId);
  const {
    messages,
    isHistoryLoading,
    historyError,
    appendMessage,
    getCurrentRequestVersion,
  } = useChatHistory(workspaceId, selectedChatId);
  const isLoading = loadingWorkspaceId === workspaceId;
  const isRequestLoading = loadingWorkspaceId !== undefined;

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (
      !workspaceId ||
      !selectedChatId ||
      !trimmedQuestion ||
      isSessionLoading ||
      isHistoryLoading ||
      isLoading ||
      isRequestPending.current
    ) {
      return;
    }

    isRequestPending.current = true;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
    };

    const requestVersion = getCurrentRequestVersion();
    appendMessage(workspaceId, selectedChatId, requestVersion, userMessage);
    setQuestion("");
    setLoadingWorkspaceId(workspaceId);

    queryWorkspace(workspaceId, {
      question: trimmedQuestion,
      chat_id: selectedChatId,
    })
      .then((response) => {
        window.dispatchEvent(
          new CustomEvent("app:chat-sessions-updated", {
            detail: { workspaceId },
          }),
        );
        appendMessage(workspaceId, selectedChatId, requestVersion, {
          id: crypto.randomUUID(),
          role: "assistant",
          content: response.answer,
          citations: response.citations,
        });
      })
      .catch((error: unknown) => {
        appendMessage(workspaceId, selectedChatId, requestVersion, {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Unable to get an answer. Please try again.",
          isError: true,
        });
      })
      .finally(() => {
        isRequestPending.current = false;
        setLoadingWorkspaceId(undefined);
      });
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
      disabled={
        !workspaceId ||
        !selectedChatId ||
        isRequestLoading ||
        isSessionLoading ||
        isHistoryLoading ||
        Boolean(sessionError)
      }
    />
  );

  if (!workspaceId) {
    return (
      <section className="flex h-full min-h-0 flex-col overflow-hidden bg-muted">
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

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden bg-muted">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <h1 className="text-2xl font-semibold tracking-tight">New Chat</h1>
        <Button type="button" className="gap-1.5 rounded-lg" variant="outline">
          <NotebookPen aria-hidden="true" />
          Notes
        </Button>
      </header>
      <div className="flex min-h-0 w-full flex-1 flex-col">
        {messages.length === 0 ? (
          <div className="mx-auto flex w-full max-w-140 flex-1 flex-col items-center justify-center px-4 pb-10 sm:px-0">
            {isHistoryLoading ? (
              <div
                className="mb-9 flex items-center gap-2 text-sm text-muted-foreground"
                role="status"
                aria-live="polite"
              >
                <Spinner className="size-4" />
                Loading chat history...
              </div>
            ) : (
              <div className="mb-9 flex flex-col items-center gap-3">
                {historyError && (
                  <p role="alert" className="text-sm text-destructive">
                    {historyError}
                  </p>
                )}
                {sessionError && (
                  <p role="alert" className="text-sm text-destructive">
                    {sessionError}
                  </p>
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
            )}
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
                        scrollAnchor={index === messages.length - 1}
                      >
                        {message.role === "user" ? (
                          <Message align="end">
                            <MessageContent className="max-w-[85%]">
                              <Bubble align="end">
                                <BubbleContent className="dark:bg-dark rounded-[18px] px-3 py-2.5 text-sm leading-relaxed text-neutral-900 dark:text-neutral-100 main:bg-neutral-300">
                                  {message.content}
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        ) : (
                          <Message>
                            <MessageContent className="max-w-full">
                              <div
                                className={
                                  message.isError ? "px-3 py-2.5" : undefined
                                }
                                role={message.isError ? "alert" : undefined}
                              >
                                {message.isError ? (
                                  <p className="text-sm text-destructive">
                                    {message.content}
                                  </p>
                                ) : (
                                  <AssistantMarkdown
                                    content={message.content}
                                  />
                                )}
                              </div>
                              {message.citations &&
                                message.citations.length > 0 && (
                                  <ChatSources
                                    citations={message.citations}
                                    workspaceId={workspaceId}
                                  />
                                )}
                            </MessageContent>
                          </Message>
                        )}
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
