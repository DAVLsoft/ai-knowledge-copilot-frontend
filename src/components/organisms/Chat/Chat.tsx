import { NotebookPen, Search } from "lucide-react";
import { useState, type SubmitEvent } from "react";

import { queryWorkspace } from "@/api/chatApi";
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
import { Textarea } from "@/components/ui/textarea";

interface ChatViewProps {
  workspaceId: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export const Chat = ({ workspaceId }: ChatViewProps) => {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuestion = question.trim();

    if (!trimmedQuestion || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuestion,
    };

    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setIsLoading(true);
    setError("");

    try {
      const response = await queryWorkspace(workspaceId, trimmedQuestion);

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
      };

      setMessages((current) => [...current, assistantMessage]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to get AI response.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const composer = (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Textarea
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        placeholder="Type your message here."
        rows={2}
        disabled={isLoading}
        className="min-h-15 resize-y rounded-lg border-input px-2 py-1.5 text-xs shadow-none"
      />

      <Button
        type="submit"
        className="size-8 w-full rounded-lg text-xs font-normal"
      >
        Send message
      </Button>
    </form>
  );

  return (
    <section className="flex h-full min-h-0 flex-col bg-muted">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-background px-6 py-4">
        <h1 className="text-2xl font-semibold tracking-tight">New Chat</h1>
        <Button type="button" className="gap-1.5 rounded-lg" variant="outline">
          <NotebookPen aria-hidden="true" />
          Notes
        </Button>
      </header>
      <div className="flex-colpt-6 mx-auto flex min-h-0 w-full max-w-140 flex-1 pb-10 sm:px-0">
        {messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center">
            <div className="mb-9 flex flex-col items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <Search className="size-4" aria-hidden="true" />
              </div>
              <h2 className="text-center text-xl font-medium">
                What do you want to find out?
              </h2>
            </div>
            <div className="w-full max-w-131">{composer}</div>
          </div>
        ) : (
          <>
            <MessageScrollerProvider autoScroll>
              <MessageScroller className="min-h-0 flex-1">
                <MessageScrollerViewport>
                  <MessageScrollerContent className="flex flex-col gap-4 py-4">
                    {messages.map((message) => (
                      <MessageScrollerItem
                        key={message.id}
                        messageId={message.id}
                        scrollAnchor={message.role === "user"}
                      >
                        {message.role === "user" ? (
                          <Message align="end">
                            <MessageContent>
                              <Bubble align="end" variant="muted">
                                <BubbleContent className="rounded-2xl bg-neutral-300 px-2.5 py-2 text-xs leading-[1.4] dark:bg-neutral-700 dark:text-neutral-100">
                                  {message.content}
                                </BubbleContent>
                              </Bubble>
                            </MessageContent>
                          </Message>
                        ) : (
                          <Message>
                            <MessageContent>
                              <p className="text-sm wrap-break-word whitespace-pre-wrap">
                                {message.content}
                              </p>
                            </MessageContent>
                          </Message>
                        )}
                      </MessageScrollerItem>
                    ))}

                    {isLoading && (
                      <MessageScrollerItem messageId="assistant-loading">
                        <Message>
                          <MessageContent>
                            <p className="text-sm text-muted-foreground">
                              Searching...
                            </p>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    )}

                    {error && (
                      <MessageScrollerItem messageId="assistant-error">
                        <Message>
                          <MessageContent>
                            <p
                              role="alert"
                              className="text-sm text-destructive"
                            >
                              {error}
                            </p>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    )}
                  </MessageScrollerContent>
                </MessageScrollerViewport>

                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
            <div className="pb-1">{composer}</div>
          </>
        )}
      </div>
    </section>
  );
};
