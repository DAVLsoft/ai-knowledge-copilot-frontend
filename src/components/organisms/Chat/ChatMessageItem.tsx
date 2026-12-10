import { AssistantMarkdown } from "@/components/organisms/Chat/AssistantMarkdown";
import { ChatSources } from "@/components/organisms/Chat/ChatSources";
import type { ChatMessage } from "@/components/organisms/Chat/useChatHistory";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";

interface ChatMessageItemProps {
  message: ChatMessage;
  workspaceId: string;
}

export const ChatMessageItem = ({
  message,
  workspaceId,
}: ChatMessageItemProps) => {
  if (message.role === "user") {
    return (
      <Message align="end">
        <MessageContent className="max-w-[85%]">
          <Bubble align="end">
            <BubbleContent className="rounded-[18px] bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground dark:bg-card main:bg-neutral-300 main:text-neutral-900">
              {message.content}
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }

  return (
    <Message>
      <MessageContent className="max-w-full">
        <div
          className={message.isError ? "px-3 py-2.5" : undefined}
          role={message.isError ? "alert" : undefined}
        >
          {message.isError ? (
            <p className="text-sm text-destructive">{message.content}</p>
          ) : (
            <AssistantMarkdown content={message.content} />
          )}
        </div>
        {message.citations && message.citations.length > 0 && (
          <ChatSources
            citations={message.citations}
            workspaceId={workspaceId}
          />
        )}
      </MessageContent>
    </Message>
  );
};
