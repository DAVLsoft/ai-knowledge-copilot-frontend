import { useId, useState } from "react";

import { ApiError } from "@/api/apiError";
import { updateWorkspace } from "@/api/workspacesApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { Workspace } from "@/types/workspace";

type Props = {
  workspace: Workspace;
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: (value: boolean) => void;
};

export const EditWorkspaceDialog = ({
  workspace,
  isEditDialogOpen,
  setIsEditDialogOpen,
}: Props) => {
  const inputId = useId();
  const errorId = useId();
  const [isUpdatingWorkspace, setIsUpdatingWorkspace] =
    useState<boolean>(false);
  const [newName, setNewName] = useState(workspace.name);
  const [prevDialogOpen, setPrevDialogOpen] = useState(isEditDialogOpen);
  const [formError, setFormError] = useState<string | null>(null);

  if (isEditDialogOpen !== prevDialogOpen) {
    setPrevDialogOpen(isEditDialogOpen);
    if (isEditDialogOpen) {
      setNewName(workspace.name);
      setFormError(null);
    }
  }

  const trimmedName = newName.trim();
  const isNameTheSame = workspace.name.trim() === trimmedName;
  const isNameEmpty = trimmedName.length === 0;

  const handleClose = () => {
    if (isUpdatingWorkspace) return;
    setIsEditDialogOpen(false);
    setNewName(workspace.name);
    setFormError(null);
  };

  const handleWorkspaceUpdate = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isUpdatingWorkspace || isNameTheSame || isNameEmpty) return;

    setIsUpdatingWorkspace(true);
    setFormError(null);

    try {
      const previousName = workspace.name;
      const updatedFields = await updateWorkspace(workspace.id, trimmedName);

      const workspaceStore = useWorkspaceStore.getState();
      const nextWorkspaces = workspaceStore.workspaces.map(
        (currentWorkspace) =>
          currentWorkspace.id === updatedFields.id
            ? {
                ...currentWorkspace,
                ...updatedFields,
              }
            : currentWorkspace,
      );

      workspaceStore.setWorkspaces(nextWorkspaces);

      const mergedWorkspace = nextWorkspaces.find(
        (currentWorkspace) => currentWorkspace.id === updatedFields.id,
      );

      if (
        workspaceStore.currentWorkspace?.id === updatedFields.id &&
        mergedWorkspace
      ) {
        workspaceStore.setCurrentWorkspace(mergedWorkspace);
      }

      toast.add({
        title: `Workspace "${previousName}" successfully renamed to "${updatedFields.name}"!`,
        type: "success",
      });

      setIsEditDialogOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const nameError = Object.entries(error.fieldErrors).find(
          ([field]) => field === "name",
        )?.[1];
        setFormError(nameError ?? error.message);
      } else {
        setFormError("Unable to rename workspace. Please try again.");
      }
    } finally {
      setIsUpdatingWorkspace(false);
    }
  };

  return (
    <Dialog
      open={isEditDialogOpen}
      onOpenChange={(open) => {
        if (isUpdatingWorkspace) return;
        setIsEditDialogOpen(open);
        if (!open) {
          setNewName(workspace.name);
          setFormError(null);
        }
      }}
    >
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <form onSubmit={handleWorkspaceUpdate}>
          <DialogHeader className="relative px-6 pt-6 pr-16">
            <DialogTitle className="mb-2 md:text-lg">
              Edit this workspace?
            </DialogTitle>
            <DialogDescription className="text-sm md:text-sm">
              You can edit workspace again.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="w-full px-6 pt-4 pb-6">
            <Field data-invalid={formError ? true : undefined}>
              <Label htmlFor={inputId}>New workspace name</Label>
              <Input
                id={inputId}
                name="workspaceName"
                value={newName}
                maxLength={255}
                disabled={isUpdatingWorkspace}
                aria-invalid={formError ? true : undefined}
                aria-describedby={formError ? errorId : undefined}
                onChange={(event) => {
                  setNewName(event.target.value);
                  if (formError) setFormError(null);
                }}
              />
              {formError && <FieldError id={errorId}>{formError}</FieldError>}
            </Field>
          </FieldGroup>
          <DialogFooter className="flex justify-end gap-2 border-t bg-muted px-6 py-6 md:pb-4.25">
            <Button
              className="rounded-lg main:border-border main:bg-background main:hover:bg-muted"
              type="button"
              variant="outline"
              size="sm"
              disabled={isUpdatingWorkspace}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              className="rounded-lg main:bg-[image:var(--primary-gradient)] main:hover:brightness-95"
              type="submit"
              size="sm"
              disabled={isNameTheSame || isUpdatingWorkspace || isNameEmpty}
            >
              {isUpdatingWorkspace ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
