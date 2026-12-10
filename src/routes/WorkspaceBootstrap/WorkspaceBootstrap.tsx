import { SearchXIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Outlet } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { createWorkspace, getAllWorkspaces } from "@/api/workspacesApi";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/stores/authStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { Workspace } from "@/types/workspace";

const DEFAULT_WORKSPACE_NAME = "My Workspace";

const isDuplicateWorkspaceError = (error: unknown): boolean =>
  error instanceof ApiError &&
  (error.status === 409 || /already exists/iu.test(error.message));

const loadInitialWorkspaces = async (): Promise<Workspace[]> => {
  const workspaces = await getAllWorkspaces();

  if (workspaces.length === 0) {
    try {
      const newWorkspace = await createWorkspace(DEFAULT_WORKSPACE_NAME);
      return [newWorkspace];
    } catch (error) {
      if (!isDuplicateWorkspaceError(error)) {
        throw error;
      }

      const existingWorkspaces = await getAllWorkspaces();
      if (existingWorkspaces.length > 0) {
        return existingWorkspaces;
      }

      throw error;
    }
  }

  return workspaces;
};

export const WorkspaceBootstrap = () => {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const status = useWorkspaceStore((state) => state.status);
  const errorMessage = useWorkspaceStore((state) => state.error);
  const [attempt, setAttempt] = useState(0);
  const bootstrapRequestRef = useRef<{
    key: string;
    promise: Promise<Workspace[]>;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const requestKey = `${userId ?? "anonymous"}:${attempt}`;

    if (bootstrapRequestRef.current?.key !== requestKey) {
      const store = useWorkspaceStore.getState();
      store.reset();
      store.setStatus("loading");

      bootstrapRequestRef.current = {
        key: requestKey,
        promise: loadInitialWorkspaces(),
      };
    }

    bootstrapRequestRef.current.promise
      .then((workspaces) => {
        if (cancelled) return;

        const store = useWorkspaceStore.getState();
        store.setWorkspaces(workspaces);

        if (workspaces.length === 1) {
          store.setCurrentWorkspace(workspaces[0]);
        } else if (
          store.currentWorkspace &&
          !workspaces.some((item) => item.id === store.currentWorkspace?.id)
        ) {
          store.setCurrentWorkspace(null);
        }

        store.setStatus("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        const message =
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your workspaces. Please try again.";

        useWorkspaceStore.getState().setStatus("error", message);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, userId]);

  if (status === "idle" || status === "loading") {
    return (
      <main className="flex h-screen items-center justify-center">
        <Spinner className="size-12" />
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted px-6 main:bg-[image:var(--muted-gradient)]">
        <Card className="w-full max-w-113.5">
          <CardHeader className="flex flex-col items-center gap-0">
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
              <SearchXIcon size={16} aria-hidden="true" />
            </div>
            <CardTitle className="mb-2">Unable to load workspaces</CardTitle>
            <CardDescription className="mb-4 text-center">
              {errorMessage ??
                "Something went wrong while loading your workspaces. Please try again."}
            </CardDescription>
            <CardAction className="self-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAttempt((prev) => prev + 1)}
                className="main:bg-[image:var(--primary-gradient)] main:text-background"
              >
                Try again
              </Button>
            </CardAction>
          </CardHeader>
        </Card>
      </main>
    );
  }

  return <Outlet />;
};
