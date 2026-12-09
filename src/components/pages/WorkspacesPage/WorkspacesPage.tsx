import {
  FolderPlusIcon,
  LogOut,
  PlusIcon,
  SearchIcon,
  SearchXIcon,
  XIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { Logo } from "@/components/atoms/Logo";
import { CreateWorkspaceDialog } from "@/components/molecules/CreateWorkspaceDialog";
import { LogoutDialog } from "@/components/molecules/LogoutDialog";
import { WorkspaceItem } from "@/components/molecules/WorkspaceItem";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export const WorkspacesPage = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const workspaces = useWorkspaceStore((state) => state.workspaces);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleWorkspaces = normalizedQuery
    ? workspaces.filter((workspace) =>
        workspace.name.toLowerCase().includes(normalizedQuery),
      )
    : workspaces;

  let workspacesContent: ReactNode;
  if (workspaces.length === 0) {
    workspacesContent = (
      <Card className="mx-auto mt-40 max-w-113.5">
        <CardHeader className="flex flex-col items-center gap-0">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <FolderPlusIcon size={16} aria-hidden="true" />
          </div>
          <CardTitle className="mb-2">No workspaces yet</CardTitle>
          <CardDescription className="mb-4 text-center">
            Create your first workspace to organize your documents and
            conversations.
          </CardDescription>
          <CardAction className="self-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateDialogOpen(true)}
              className="main:bg-[image:var(--primary-gradient)] main:text-background"
            >
              <PlusIcon aria-hidden="true" />
              Create Workspace
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    );
  } else if (visibleWorkspaces.length > 0) {
    workspacesContent = (
      <div className="flex flex-wrap gap-4">
        {visibleWorkspaces.map((workspace) => (
          <WorkspaceItem workspace={workspace} key={workspace.id} />
        ))}
      </div>
    );
  } else {
    workspacesContent = (
      <Card className="mx-auto mt-40 max-w-113.5">
        <CardHeader className="flex flex-col items-center gap-0">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
            <SearchXIcon size={16} aria-hidden="true" />
          </div>
          <CardTitle className="mb-2">No workspaces found</CardTitle>
          <CardDescription className="mb-4 text-center">
            No workspaces match your search. Try a different search term.
          </CardDescription>
          <CardAction className="self-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSearchQuery("")}
              className="main:bg-[image:var(--primary-gradient)] main:text-background"
            >
              Clear search
            </Button>
          </CardAction>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <main className="mx-0 min-h-screen w-full bg-muted main:bg-[image:var(--muted-gradient)]">
        <div className="border-b border-border bg-background">
          <div className="mx-auto flex max-w-360 items-center justify-between p-6">
            <div className="flex items-center gap-x-4">
              <Logo className="shrink-0" />
              <span className="text-2xl font-medium">DAVLsoft</span>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Account menu"
                className="cursor-pointer p-2"
              >
                <Avatar className="size-8 rounded-lg">
                  <AvatarImage src="/avatar.png" alt="Avatar image" />
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-(--anchor-width) max-w-38.25 rounded-lg p-0"
                side="left"
                align="center"
                sideOffset={8}
              >
                <DropdownMenuItem
                  onClick={() => setIsLogoutDialogOpen(true)}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="stroke-destructive" aria-hidden="true" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="mx-auto max-w-360 p-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-[32px] font-medium">All workspaces</h1>
              <p className="text-base text-muted-foreground">
                Manage and access your workspaces.
              </p>
            </div>
            <Button
              type="button"
              className="rounded-lg main:bg-[image:var(--primary-gradient)]"
              onClick={() => setIsCreateDialogOpen(true)}
            >
              <PlusIcon aria-hidden="true" />
              Create Workspace
            </Button>
          </div>
          <div className="mb-6">
            <InputGroup className="max-w-84 overflow-hidden bg-background! main:border-border">
              <InputGroupAddon
                align="inline-start"
                className="main:bg-background"
              >
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search workspaces..."
                className="main:bg-background"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              {searchQuery && (
                <InputGroupAddon align="inline-end" className="p-0 pr-1">
                  <Button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                    variant="ghost"
                  >
                    <XIcon aria-hidden="true" />
                  </Button>
                </InputGroupAddon>
              )}
            </InputGroup>
          </div>
          {workspacesContent}
        </div>
      </main>
      <LogoutDialog
        isLogoutDialogOpen={isLogoutDialogOpen}
        setIsLogoutDialogOpen={setIsLogoutDialogOpen}
      />
      <CreateWorkspaceDialog
        isCreateDialogOpen={isCreateDialogOpen}
        setIsCreateDialogOpen={setIsCreateDialogOpen}
      />
    </>
  );
};
