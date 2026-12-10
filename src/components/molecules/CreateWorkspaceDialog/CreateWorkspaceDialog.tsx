import { useId, useState } from "react";

import { ApiError } from "@/api/apiError";
import { createWorkspace } from "@/api/workspacesApi";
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

type Props = {
  isCreateDialogOpen: boolean;
  setIsCreateDialogOpen: (value: boolean) => void;
};

export const CreateWorkspaceDialog = ({
  isCreateDialogOpen,
  setIsCreateDialogOpen,
}: Props) => {
  const inputId = useId();
  const errorId = useId();
  const [isCreatingWorkspace, setIsCreatingWorkspace] =
    useState<boolean>(false);
  const [name, setName] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const trimmedName = name.trim();
  const isNameEmpty = trimmedName.length === 0;

  const handleClose = () => {
    if (isCreatingWorkspace) return;
    setIsCreateDialogOpen(false);
    setName("");
    setFormError(null);
  };

  const handleWorkspaceCreate = async (
    event: React.SubmitEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (isCreatingWorkspace || isNameEmpty) return;

    setIsCreatingWorkspace(true);
    setFormError(null);

    try {
      const createdWorkspace = await createWorkspace(trimmedName);
      const store = useWorkspaceStore.getState();
      store.setWorkspaces([...store.workspaces, createdWorkspace]);

      toast.add({
        title: "Workspace successfully created!",
        type: "success",
      });

      setName("");
      setIsCreateDialogOpen(false);
    } catch (error) {
      if (error instanceof ApiError) {
        const nameError = Object.entries(error.fieldErrors).find(
          ([field]) => field === "name",
        )?.[1];
        setFormError(nameError ?? error.message);
      } else {
        setFormError("Unable to create workspace. Please try again.");
      }
    } finally {
      setIsCreatingWorkspace(false);
    }
  };

  return (
    <Dialog
      open={isCreateDialogOpen}
      onOpenChange={(open) => {
        if (isCreatingWorkspace) return;
        setIsCreateDialogOpen(open);
        if (!open) {
          setName("");
          setFormError(null);
        }
      }}
    >
      <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
        <form onSubmit={handleWorkspaceCreate}>
          <DialogHeader className="relative px-6 pt-6 pr-16">
            <DialogTitle className="mb-2 md:text-lg">
              Create workspace
            </DialogTitle>
            <DialogDescription className="text-sm md:text-sm">
              Create a new workspace to organize your documents and
              conversations in one place.
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="w-full px-6 pt-4 pb-6">
            <Field data-invalid={formError ? true : undefined}>
              <Label htmlFor={inputId}>Workspace name</Label>
              <Input
                id={inputId}
                name="workspaceName"
                value={name}
                maxLength={255}
                disabled={isCreatingWorkspace}
                aria-invalid={formError ? true : undefined}
                aria-describedby={formError ? errorId : undefined}
                onChange={(event) => {
                  setName(event.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Enter workspace name"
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
              disabled={isCreatingWorkspace}
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button
              className="rounded-lg main:bg-[image:var(--primary-gradient)] main:hover:brightness-95"
              type="submit"
              size="sm"
              disabled={isCreatingWorkspace || isNameEmpty}
            >
              {isCreatingWorkspace ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
