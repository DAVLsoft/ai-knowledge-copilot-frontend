import { useCallback, useEffect, useRef, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { getCurrentUser, refreshAccessToken } from "@/api/authAPI";
import { subscribeAuthSync } from "@/api/authSync";
import { DocumentsPage } from "@/components/pages/DocumentsPage";
import { LoginPage } from "@/components/pages/LoginPage";
import { NewChatPage } from "@/components/pages/NewChatPage";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { RegisterPage } from "@/components/pages/RegisterPage";
import { WorkspacesPage } from "@/components/pages/WorkspacesPage";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { WorkspaceTemplate } from "@/components/templates/WorkspaceTemplate";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { GuestRoute } from "@/routes/GuestRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { WorkspaceBootstrap } from "@/routes/WorkspaceBootstrap";
import { WorkspaceEntryRedirect } from "@/routes/WorkspaceEntryRedirect";
import { useAuthStore } from "@/stores/authStore";
import { useChatStore } from "@/stores/chatStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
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

const WorkspaceIndexRedirect = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const workspace = useWorkspaceStore((state) =>
    state.workspaces.find((item) => item.id === workspaceId),
  );

  if (!workspace) {
    return <Navigate to={ROUTES.workspaces} replace />;
  }

  return <Navigate to={ROUTES.workspaceDefault(workspace)} replace />;
};

export const App = () => {
  const navigate = useNavigate();
  const bootstrapRequest = useRef<Promise<BootstrapResult> | null>(null);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [bootstrapAttempt, setBootstrapAttempt] = useState(0);

  useEffect(() => {
    return subscribeAuthSync({
      onLoggedIn: () => {
        setBootstrapError(null);
      },
      onAccountChanged: () => {
        // Account changed in another tab; clear cached workspaces and chats and reset route.
        useChatStore.getState().reset();
        useWorkspaceStore.getState().reset();
        navigate(ROUTES.home, { replace: true });
      },
    });
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;
    const startSessionVersion = useAuthStore.getState().sessionVersion;

    bootstrapRequest.current ??= bootstrapAuth();

    bootstrapRequest.current
      .then((result) => {
        if (cancelled) return;

        const currentAuth = useAuthStore.getState();
        if (
          currentAuth.sessionVersion !== startSessionVersion ||
          currentAuth.status === "authenticated"
        ) {
          return;
        }

        if (result.kind === "authenticated") {
          setBootstrapError(null);
          currentAuth.setUser(result.user);
          currentAuth.setStatus("authenticated");
          return;
        }

        if (result.kind === "transient-error") {
          setBootstrapError(result.message);
          return;
        }

        setBootstrapError(null);
        currentAuth.logout();
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        const currentAuth = useAuthStore.getState();
        if (
          currentAuth.sessionVersion !== startSessionVersion ||
          currentAuth.status === "authenticated"
        ) {
          return;
        }

        setBootstrapError(
          error instanceof Error
            ? error.message
            : "Unable to restore your session. Please try again.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [bootstrapAttempt]);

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
              useAuthStore.getState().logout();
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
        <Route element={<AuthTemplate />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceBootstrap />}>
          <Route path={ROUTES.home} element={<WorkspaceEntryRedirect />} />
          <Route path={ROUTES.workspaces} element={<WorkspacesPage />} />

          <Route element={<WorkspaceTemplate />}>
            <Route
              path={ROUTES.workspacePattern}
              element={<WorkspaceIndexRedirect />}
            />
            <Route
              path={ROUTES.workspaceDocumentsPattern}
              element={<DocumentsPage />}
            />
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
