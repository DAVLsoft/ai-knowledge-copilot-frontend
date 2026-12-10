import { Check, Copy } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import ReactMarkdown, { type Components } from "react-markdown";

import { Button } from "@/components/ui/button";

const COPY_FEEDBACK_RESET_MS = 2000;

const getTextContent = (node: ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getTextContent).join("");
  }

  if (typeof node === "object" && node !== null && "props" in node) {
    const element = node as { props: { children?: ReactNode } };
    return getTextContent(element.props.children);
  }

  return "";
};

const CodeBlock = ({ children }: ComponentProps<"pre">) => {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const resetTimerRef = useRef<number | null>(null);
  const code = getTextContent(children).replace(/\n$/u, "");

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const scheduleCopyReset = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = window.setTimeout(() => {
      setCopyState("idle");
      resetTimerRef.current = null;
    }, COPY_FEEDBACK_RESET_MS);
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }

    scheduleCopyReset();
  };

  const copyLabel = {
    idle: "Copy code",
    copied: "Copied",
    failed: "Copy failed",
  }[copyState];

  return (
    <div className="my-4 min-w-0 overflow-hidden rounded-lg border bg-background">
      <div className="flex items-center justify-between border-b px-3 py-1.5">
        <span className="text-xs text-muted-foreground">Code</span>
        <Button
          type="button"
          size="xs"
          variant="ghost"
          aria-label={copyLabel}
          onClick={copyCode}
        >
          {copyState === "copied" ? <Check /> : <Copy />}
          {copyLabel}
        </Button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3 text-xs leading-relaxed [&_code]:rounded-none [&_code]:bg-transparent [&_code]:p-0 [&_code]:whitespace-pre [&_code]:text-inherit">
        {children}
      </pre>
    </div>
  );
};

const components: Components = {
  h1: ({ children }) => (
    <h1 className="mt-5 mb-3 text-xl font-semibold tracking-tight first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-5 mb-2 text-lg font-semibold tracking-tight first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-4 mb-2 text-base font-semibold first:mt-0">{children}</h3>
  ),
  p: ({ children }) => <p className="my-3 leading-relaxed">{children}</p>,
  a: ({ children, ...props }) => (
    <a
      className="text-primary underline underline-offset-4"
      rel="noreferrer"
      target="_blank"
      {...props}
    >
      {children}
    </a>
  ),
  ul: ({ children }) => (
    <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 pl-4 text-foreground/80">
      {children}
    </blockquote>
  ),
  code: ({ children, className, ...props }) =>
    className ? (
      <code className={`${className} whitespace-pre`} {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
        {children}
      </code>
    ),
  pre: CodeBlock,
  hr: () => <hr className="my-4 border-border" />,
};

interface AssistantMarkdownProps {
  content: string;
}

export const AssistantMarkdown = ({ content }: AssistantMarkdownProps) => (
  <div className="min-w-0 text-sm wrap-break-word">
    <ReactMarkdown components={components}>{content}</ReactMarkdown>
  </div>
);
