import { useState } from "react";

import { ApiError } from "@/api/apiError";
import { deleteWorkspace } from "@/api/workspacesApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useChatStore } from "@/stores/chatStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { Workspace } from "@/types/workspace";

type Props = {
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (value: boolean) => void;
  workspace: Workspace;
};

const isGloballyToastedError = (error: ApiError): boolean =>
  error.status === null ||
  error.status === 403 ||
  error.status === 404 ||
  error.status === 429 ||
  error.status >= 500 ||
  error.code === "AUTH_SESSION_EXPIRED";

export const DeleteWorkspaceDialog = ({
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  workspace,
}: Props) => {
  const [isDeletingWorkspace, setIsDeletingWorkspace] =
    useState<boolean>(false);

  const removeWorkspaceFromStore = () => {
    useChatStore.getState().removeWorkspace(workspace.id);
    const store = useWorkspaceStore.getState();
    store.setWorkspaces(
      store.workspaces.filter(({ id }) => id !== workspace.id),
    );
    if (store.currentWorkspace?.id === workspace.id) {
      store.setCurrentWorkspace(null);
    }
  };

  const handleWorkspaceDelete = async () => {
    if (isDeletingWorkspace) return;

    setIsDeletingWorkspace(true);

    try {
      await deleteWorkspace(workspace.id);
      removeWorkspaceFromStore();

      toast.add({
        title: `Workspace "${workspace.name}" successfully deleted!`,
        type: "success",
      });

      setIsDeleteDialogOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 404) {
          removeWorkspaceFromStore();
          setIsDeleteDialogOpen(false);
        } else if (!isGloballyToastedError(error)) {
          toast.add({
            title: error.message,
            type: "error",
          });
        }
      } else {
        toast.add({
          title: "Unable to delete workspace. Please try again.",
          type: "error",
        });
      }
    } finally {
      setIsDeletingWorkspace(false);
    }
  };

  return (
    <Dialog
      open={isDeleteDialogOpen}
      onOpenChange={(open) => {
        if (!isDeletingWorkspace) setIsDeleteDialogOpen(open);
      }}
    >
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <DialogHeader className="relative px-6 py-6 pr-16">
          <DialogTitle className="mb-2 md:text-lg">
            Delete workspace
          </DialogTitle>
          <DialogDescription className="text-sm md:text-sm">
            Are you sure you want to delete &ldquo;{workspace.name}&rdquo;? All
            documents and chat history within this workspace will be permanently
            deleted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-end gap-2 border-t bg-muted px-6 py-6 md:pb-4.25">
          <Button
            className="rounded-lg main:border-border main:bg-background main:hover:bg-muted"
            type="button"
            variant="outline"
            size="sm"
            disabled={isDeletingWorkspace}
            onClick={() => {
              setIsDeleteDialogOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            className="rounded-lg main:bg-[image:var(--primary-gradient)] main:hover:brightness-95"
            type="button"
            size="sm"
            disabled={isDeletingWorkspace}
            onClick={handleWorkspaceDelete}
          >
            {isDeletingWorkspace ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
