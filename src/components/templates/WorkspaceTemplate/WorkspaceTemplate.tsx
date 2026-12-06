import { Outlet } from "react-router-dom";

import { AppSidebar } from "@/components/organisms/Sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/providers/ThemeProvider";

export const WorkspaceTemplate = () => {
  return (
    <ThemeProvider>
      <SidebarProvider>
        <AppSidebar collapsible="icon" />
        <SidebarInset>
          <main className="gray:bg-[image:var(--muted-gradient)]">
            <Outlet />
          </main>
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
};
