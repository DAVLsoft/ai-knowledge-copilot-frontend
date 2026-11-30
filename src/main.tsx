import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";

import { ApiErrorToasts } from "@/components/molecules/ApiErrorToasts";
import { ErrorBoundary } from "@/components/molecules/ErrorBoundary/index.ts";
import { Toaster } from "@/components/ui/toast.tsx";

import { App } from "./App.tsx";

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster>
          <App />
          <ApiErrorToasts />
        </Toaster>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
