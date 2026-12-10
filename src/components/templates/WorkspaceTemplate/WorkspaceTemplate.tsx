import { useEffect } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";

import { AppSidebar } from "@/components/organisms/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ROUTES } from "@/constants/routes";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export const WorkspaceTemplate = () => {
  const { workspaceId } = useParams();
  const workspaces = useWorkspaceStore((state) => state.workspaces);

  const currentWorkspace = workspaces.find(
    (workspace) => workspace.id === workspaceId,
  );

  useEffect(() => {
    if (currentWorkspace) {
      useWorkspaceStore.getState().setCurrentWorkspace(currentWorkspace);
    }
  }, [currentWorkspace]);

  if (!currentWorkspace) {
    return <Navigate to={ROUTES.workspaces} replace />;
  }

  return (
    <SidebarProvider className="h-svh min-h-0">
      <AppSidebar collapsible="icon" />
      <SidebarInset className="min-h-0 overflow-y-auto main:bg-(image:--muted-gradient)">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};
