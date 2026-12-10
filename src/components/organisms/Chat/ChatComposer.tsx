import {
  InputGroup,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

import type { KeyboardEventHandler, SubmitEventHandler } from "react";

const MAX_QUESTION_LENGTH = 4000;
const SHOW_COUNTER_THRESHOLD = 3500;

interface ChatComposerProps {
  question: string;
  disabled: boolean;
  sending: boolean;
  onQuestionChange: (question: string) => void;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onKeyDown: KeyboardEventHandler<HTMLTextAreaElement>;
}

export const ChatComposer = ({
  question,
  disabled,
  sending,
  onQuestionChange,
  onSubmit,
  onKeyDown,
}: ChatComposerProps) => {
  const isTooLong = question.length > MAX_QUESTION_LENGTH;

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-2">
      <InputGroup className="h-auto rounded-lg bg-background shadow-sm">
        <InputGroupTextarea
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Type your message here."
          aria-label="Your question"
          rows={2}
          maxLength={MAX_QUESTION_LENGTH}
          disabled={disabled}
          className="h-16 resize-y px-2.5 py-2 text-sm"
        />
      </InputGroup>
      {question.length >= SHOW_COUNTER_THRESHOLD && (
        <p
          className={`text-right text-xs ${
            isTooLong ? "text-destructive" : "text-muted-foreground"
          }`}
        >
          {question.length} / {MAX_QUESTION_LENGTH}
        </p>
      )}
      <InputGroupButton
        type="submit"
        variant="default"
        aria-label="Send message"
        className="h-7 w-full rounded-lg"
        disabled={disabled || !question.trim() || isTooLong}
      >
        {sending ? "Sending..." : "Send message"}
      </InputGroupButton>
    </form>
  );
};
