import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";

import { App } from "@/App.tsx";
import { ApiErrorToasts } from "@/components/molecules/ApiErrorToasts";
import { ErrorBoundary } from "@/components/molecules/ErrorBoundary/index.ts";
import { Toaster } from "@/components/ui/toast.tsx";
import { TooltipProvider } from "@/components/ui/tooltip.tsx";
import { ThemeProvider } from "@/providers/ThemeProvider.tsx";

const renderApp = () => {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <ThemeProvider>
        <ErrorBoundary>
          <BrowserRouter>
            <TooltipProvider>
              <Toaster>
                <App />
                <ApiErrorToasts />
              </Toaster>
            </TooltipProvider>
          </BrowserRouter>
        </ErrorBoundary>
      </ThemeProvider>
    </StrictMode>,
  );
};

const startApp = async () => {
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === "true") {
    const { worker } = await import("@/mocks/browser");
    await worker.start({ onUnhandledFrame: "bypass", quiet: true });
  }

  renderApp();
};

await startApp();
