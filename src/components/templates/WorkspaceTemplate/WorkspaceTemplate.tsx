import { Outlet } from "react-router-dom";

import { AppSidebar } from "@/components/organisms/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const WorkspaceTemplate = () => {
  return (
    <SidebarProvider>
      <AppSidebar collapsible="icon" />
      <SidebarInset className="main:bg-[image:var(--muted-gradient)]">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};
