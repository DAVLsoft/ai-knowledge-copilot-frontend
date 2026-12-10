import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { getCurrentUser, refreshAccessToken } from "@/api/authAPI";
import { subscribeAuthSync } from "@/api/authSync";
import { DocumentsPage } from "@/components/pages/DocumentsPage";
import { LoginPage } from "@/components/pages/LoginPage";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { RegisterPage } from "@/components/pages/RegisterPage";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { WorkspaceTemplate } from "@/components/templates/WorkspaceTemplate";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { GuestRoute } from "@/routes/GuestRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { WorkspaceDocumentsRedirect } from "@/routes/WorkspaceDocumentsRedirect";
import { WorkspaceIdRoute } from "@/routes/WorkspaceIdRoute/WorkspaceIdRoute";
import { useAuthStore } from "@/stores/authStore";
import type { User } from "@/types/user";

const BOOTSTRAP_REFRESH_TIMEOUT_MS = 5_000;

type BootstrapResult =
  | { kind: "authenticated"; user: User }
  | { kind: "unauthenticated" }
  | { kind: "transient-error"; message: string };

const isAuthFailure = (error: unknown): boolean =>
  error instanceof ApiError && (error.status === 401 || error.status === 403);

const fetchCurrentUserWithRetry = async (): Promise<User> => {
  try {
    return await getCurrentUser({ skipAuthRefresh: true });
  } catch (error) {
    if (isAuthFailure(error)) {
      throw error;
    }

    return getCurrentUser({ skipAuthRefresh: true });
  }
};

const bootstrapAuth = async (): Promise<BootstrapResult> => {
  try {
    await refreshAccessToken(BOOTSTRAP_REFRESH_TIMEOUT_MS);
  } catch (error) {
    if (isAuthFailure(error)) {
      return { kind: "unauthenticated" };
    }

    return {
      kind: "transient-error",
      message:
        error instanceof Error
          ? error.message
          : "Unable to restore your session. Please try again.",
    };
  }

  try {
    const user = await fetchCurrentUserWithRetry();
    return { kind: "authenticated", user };
  } catch (error) {
    if (isAuthFailure(error)) {
      return { kind: "unauthenticated" };
    }

    return {
      kind: "transient-error",
      message:
        error instanceof Error
          ? error.message
          : "Unable to load your profile. Please try again.",
    };
  }
};

import { NewChatPage } from "./components/pages/NewChatPage/NewChatPage";

export const App = () => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const bootstrapRequest = useRef<Promise<BootstrapResult> | null>(null);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    return subscribeAuthSync(() => {
      // Account changed in another tab; reset route to avoid stale workspace URLs.
      navigate(ROUTES.documents, { replace: true });
    });
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    bootstrapRequest.current ??= bootstrapAuth();

    bootstrapRequest.current
      .then((result) => {
        if (cancelled) return;

        if (result.kind === "authenticated") {
          setBootstrapError(null);
          useAuthStore.getState().setUser(result.user);
          useAuthStore.getState().setStatus("authenticated");
          return;
        }

        if (result.kind === "transient-error") {
          setBootstrapError(result.message);
          return;
        }

        setBootstrapError(null);
        logout();
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setBootstrapError(
            error instanceof Error
              ? error.message
              : "Unable to restore your session. Please try again.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [bootstrapAttempt, logout]);

  const handleRetryBootstrap = useCallback(() => {
    bootstrapRequest.current = null;
    setBootstrapError(null);
    useAuthStore.getState().setStatus("loading");
    setBootstrapAttempt((attempt) => attempt + 1);
  }, []);

  if (bootstrapError) {
    return (
      <main className="flex h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p role="alert" className="max-w-md text-sm text-destructive">
          {bootstrapError}
        </p>
        <div className="flex gap-2">
          <Button type="button" onClick={handleRetryBootstrap}>
            Try again
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setBootstrapError(null);
              logout();
            }}
          >
            Go to login
          </Button>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route
          path={ROUTES.home}
          element={<Navigate to={ROUTES.login} replace />}
        />
        <Route element={<AuthTemplate />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceTemplate />}>
          <Route
            path={ROUTES.documents}
            element={<WorkspaceDocumentsRedirect />}
          />
          <Route
            path={ROUTES.chat}
            element={<WorkspaceDocumentsRedirect destination="chat" />}
          />
          <Route element={<WorkspaceIdRoute destination="documents" />}>
            <Route
              path={ROUTES.workspaceDocumentsPattern}
              element={<DocumentsPage />}
            />
          </Route>
          <Route element={<WorkspaceIdRoute destination="chat" />}>
            <Route
              path={ROUTES.workspaceChatPattern}
              element={<NewChatPage />}
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
