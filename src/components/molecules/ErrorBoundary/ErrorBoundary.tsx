import {
  ErrorBoundary as ReactErrorBoundary,
  type FallbackProps,
} from "react-error-boundary";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "../../ui/card";

import type { ErrorInfo, ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
};

const ErrorFallback = ({ resetErrorBoundary }: FallbackProps) => {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle
            id="application-error-title"
            className="mb-3 text-xl font-semibold"
          >
            Something went wrong
          </CardTitle>
          <CardDescription>
            The application encountered an unexpected error. Please try again.
          </CardDescription>
        </CardHeader>
        <CardFooter className="justify-center">
          <Button onClick={() => resetErrorBoundary()}>Try again</Button>
        </CardFooter>
      </Card>
    </main>
  );
};

export const ErrorBoundary = ({ children }: ErrorBoundaryProps) => {
  const handleError = (error: unknown, info: ErrorInfo) => {
    // eslint-disable-next-line no-console
    console.error("Unhandled application error", error, info);
  };

  return (
    <ReactErrorBoundary FallbackComponent={ErrorFallback} onError={handleError}>
      {children}
    </ReactErrorBoundary>
  );
};
