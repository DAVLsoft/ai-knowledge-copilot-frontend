import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { createWorkspace, getWorkspaces } from "@/api/workspacesApi";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";

const DEFAULT_WORKSPACE_NAME = "My Workspace";
let workspaceResolutionRequest: Promise<string> | null = null;

const isDuplicateWorkspaceError = (error: unknown): boolean =>
  error instanceof ApiError &&
  (error.status === 409 || /already exists/iu.test(error.message));

const getOrCreateWorkspaceId = async (): Promise<string> => {
  const workspaces = await getWorkspaces();
  if (workspaces.length > 0) {
    return workspaces[0].id;
  }

  try {
    const workspace = await createWorkspace(DEFAULT_WORKSPACE_NAME);
    return workspace.id;
  } catch (error) {
    if (!isDuplicateWorkspaceError(error)) {
      throw error;
    }

    const existingWorkspaces = await getWorkspaces();
    const existingWorkspace = existingWorkspaces.find(
      (workspace) => workspace.name === DEFAULT_WORKSPACE_NAME,
    );
    if (existingWorkspace) {
      return existingWorkspace.id;
    }

    throw error;
  }
};

const resolveWorkspaceIdOnce = async (): Promise<string> => {
  workspaceResolutionRequest ??= getOrCreateWorkspaceId().finally(() => {
    workspaceResolutionRequest = null;
  });

  return workspaceResolutionRequest;
};

interface WorkspaceDocumentsRedirectProps {
  destination?: "documents" | "chat";
}

export const WorkspaceDocumentsRedirect = ({
  destination = "documents",
}: WorkspaceDocumentsRedirectProps) => {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    resolveWorkspaceIdOnce()
      .then((id) => {
        if (!cancelled) setWorkspaceId(id);
      })
      .catch((requestError: unknown) => {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Unable to load workspace.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (workspaceId) {
    const target =
      destination === "chat"
        ? ROUTES.workspaceChat(workspaceId)
        : ROUTES.workspaceDocuments(workspaceId);

    return <Navigate to={target} replace />;
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center">
      <Spinner className="size-12" />
    </main>
  );
};
