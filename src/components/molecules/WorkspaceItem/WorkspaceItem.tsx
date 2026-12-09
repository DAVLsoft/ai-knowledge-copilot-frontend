import { cn } from "cn";
import {
  ArrowRightIcon,
  EditIcon,
  EllipsisIcon,
  GalleryVerticalEndIcon,
  TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { DeleteWorkspaceDialog } from "@/components/molecules/DeleteWorkspaceDialog";
import { EditWorkspaceDialog } from "@/components/molecules/EditWorkspaceDialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTES } from "@/constants/routes";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import type { Workspace } from "@/types/workspace";

type Props = {
  workspace: Workspace;
};

const formatUpdatedDate = (updatedAt: string): string | null => {
  const date = new Date(updatedAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getFullYear();
  const month = date.toLocaleString("en-US", { month: "short" });
  const day = date.getDate();

  return `${month} ${day}, ${year}`;
};

export const WorkspaceItem = ({ workspace }: Props) => {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const formattedDate = formatUpdatedDate(workspace.updated_at);
  const documentsLabel =
    workspace.documents_count === 1 ? "document" : "documents";

  return (
    <>
      <div className="flex w-84 flex-col gap-4 rounded-xl border border-border bg-background p-4 dark:bg-card">
        <div className="flex w-full items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-foreground">
            <GalleryVerticalEndIcon
              className="text-background"
              size={20}
              aria-hidden="true"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              className="cursor-pointer"
              render={
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Actions for ${workspace.name}`}
                >
                  <EllipsisIcon size={16} aria-hidden="true" />
                </Button>
              }
            />
            <DropdownMenuContent
              className="w-(--anchor-width) max-w-38.25 rounded-lg p-0"
              side="bottom"
              align="end"
              sideOffset={4}
            >
              <DropdownMenuItem onClick={() => setIsEditDialogOpen(true)}>
                <EditIcon aria-hidden="true" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setIsDeleteDialogOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <TrashIcon className="stroke-destructive" aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex w-full flex-col gap-1 wrap-anywhere">
          <h2 className="text-base leading-6 font-medium">{workspace.name}</h2>
          <p className="text-sm leading-5 text-muted-foreground">
            {workspace.documents_count} {documentsLabel}
          </p>
        </div>
        {formattedDate && (
          <p className="text-sm leading-5 text-muted-foreground">
            Updated {formattedDate}
          </p>
        )}
        <div className="mt-auto pt-4">
          <Link
            to={ROUTES.workspaceDocuments(workspace.id)}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "group w-full main:border-ring",
            )}
            onClick={() =>
              useWorkspaceStore.getState().setCurrentWorkspace(workspace)
            }
          >
            Open workspace
            <ArrowRightIcon
              className="duration-md transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
      <EditWorkspaceDialog
        key={`${workspace.id}-${workspace.name}`}
        workspace={workspace}
        isEditDialogOpen={isEditDialogOpen}
        setIsEditDialogOpen={setIsEditDialogOpen}
      />
      <DeleteWorkspaceDialog
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        workspace={workspace}
      />
    </>
  );
};
