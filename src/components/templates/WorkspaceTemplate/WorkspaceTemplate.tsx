import { Outlet } from "react-router-dom";

import { AppSidebar } from "@/components/organisms/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const WorkspaceTemplate = () => {
  return (
    <SidebarProvider className="h-svh min-h-0">
      <AppSidebar collapsible="icon" />
      <SidebarInset className="min-h-0 main:bg-[image:var(--muted-gradient)]">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};
