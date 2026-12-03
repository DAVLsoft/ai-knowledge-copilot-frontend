import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";

import { createWorkspace, getWorkspaces } from "@/api/workspacesApi";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";

export const WorkspaceDocumentsRedirect = () => {
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const workspaceRequest = useRef<Promise<string> | null>(null);

  useEffect(() => {
    workspaceRequest.current ??= getWorkspaces().then(async (workspaces) => {
      if (workspaces.length > 0) {
        return workspaces[0].id;
      }

      const workspace = await createWorkspace("My Workspace");
      return workspace.id;
    });

    let cancelled = false;
    workspaceRequest.current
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
    return <Navigate to={ROUTES.workspaceDocuments(workspaceId)} replace />;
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
