import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "./components/ui/toast.tsx";
import ApiErrorToasts from "./components/molecules/ApiErrorToasts/ApiErrorToasts.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Toaster>
        <App />
        <ApiErrorToasts />
      </Toaster>
    </BrowserRouter>
  </StrictMode>,
);
