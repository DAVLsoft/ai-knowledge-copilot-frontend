import { NotebookPen, Search } from "lucide-react";
import { useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";

import { ApiError } from "@/api/apiError";
import { queryWorkspace } from "@/api/chatApi";
import { DEMO_MESSAGES } from "@/components/organisms/Chat/chatDemoData";
import { ChatSources } from "@/components/organisms/Chat/ChatSources";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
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
import type { ChatCitation } from "@/types/chat";

interface ChatViewProps {
  workspaceId?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: ChatCitation[];
  isError?: boolean;
}

export const Chat = ({ workspaceId }: ChatViewProps) => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    import.meta.env.DEV ? DEMO_MESSAGES : [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const isRequestPending = useRef(false);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (
      !workspaceId ||
      !trimmedQuestion ||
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

    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setIsLoading(true);

    queryWorkspace(workspaceId, trimmedQuestion)
      .then((response) => {
        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: response.answer,
            citations: response.citations,
          },
        ]);
      })
      .catch((error: unknown) => {
        let errorMessage = "Unable to get an answer. Please try again.";
        if (error instanceof ApiError || error instanceof Error) {
          errorMessage = error.message;
        }

        setMessages((current) => [
          ...current,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: errorMessage,
            isError: true,
          },
        ]);
      })
      .finally(() => {
        isRequestPending.current = false;
        setIsLoading(false);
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
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-2">
      <InputGroup className="h-auto rounded-lg bg-background shadow-sm">
        <InputGroupTextarea
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Type your message here."
          aria-label="Your question"
          rows={2}
          disabled={!workspaceId || isLoading}
          className="h-16 resize-y px-2.5 py-2 text-sm"
        />
      </InputGroup>

      <InputGroupButton
        type="submit"
        variant="default"
        aria-label="Send message"
        className="h-7 w-full rounded-lg"
      >
        {isLoading ? "Sending..." : "Send message"}
      </InputGroupButton>
    </form>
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
            <div className="mb-9 flex flex-col items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-background">
                <Search className="size-4" aria-hidden="true" />
              </div>
              <h2 className="text-center text-xl font-medium">
                What do you want to find out?
              </h2>
            </div>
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
                                <BubbleContent className="rounded-[18px] bg-neutral-300 px-3 py-2.5 text-sm leading-relaxed text-neutral-900 dark:bg-neutral-700 dark:text-neutral-100">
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
                                  message.isError
                                    ? "px-3 py-2.5 text-sm text-destructive"
                                    : "px-3 py-2.5 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap"
                                }
                                role={message.isError ? "alert" : undefined}
                              >
                                {message.content}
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
                              Searching your workspace...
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
