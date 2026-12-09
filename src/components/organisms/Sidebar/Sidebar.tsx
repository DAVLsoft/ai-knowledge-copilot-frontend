import { Pin, History, PencilLine, File, BookOpen } from "lucide-react";
import * as React from "react";
import { useParams } from "react-router-dom";

import { Logo } from "@/components/atoms/Logo";
import { Navigation } from "@/components/molecules/Navigation";
import { NavUser } from "@/components/molecules/NavUser";
import { ThemeSwitcher } from "@/components/molecules/ThemeSwitcher";
import { WorkspaceSwitcher } from "@/components/molecules/WorkspaceSwitcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

const data = {
  navMain: [
    {
      title: "Documents",
      url: ROUTES.workspaces,
      icon: File,
    },
    {
      title: "New Chat",
      url: "#",
      icon: PencilLine,
    },
    {
      title: "Pinned",
      url: "#",
      icon: Pin,
      isActive: false,
      items: [
        {
          title: "Vacation/PTO policy",
          url: "#",
        },
        {
          title: "Work schedule/sick leave",
          url: "#",
        },
        {
          title: "Company details/templates",
          url: "#",
        },
      ],
    },
    {
      title: "History",
      url: "#",
      icon: History,
      isActive: false,
      items: [
        {
          title: "Customer service guidelines",
          url: "#",
        },
        {
          title: "How do I arrange a business trip?",
          url: "#",
        },
        {
          title: "Sample contract",
          url: "#",
        },
      ],
    },
    {
      title: "Experience more",
      url: "#",
      icon: BookOpen,
      isActive: false,
      items: [
        {
          title: "About Us",
          url: "#",
        },
        {
          title: "Privacy Policy",
          url: "#",
        },
        {
          title: "About this Product",
          url: "#",
        },
      ],
    },
  ],
};

export const AppSidebar = ({
  ...props
}: React.ComponentProps<typeof Sidebar>) => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navItems = data.navMain.map((item) =>
    item.title === "Documents" && workspaceId
      ? {
          ...item,
          url: ROUTES.workspaceDocuments(workspaceId),
        }
      : item,
  );

  const user = useAuthStore((state) => state.user);
  const { isMobile, setOpen, setOpenMobile } = useSidebar();

  return (
    <Sidebar className="bg-sidebar py-6" {...props}>
      <SidebarHeader className="flex flex-row justify-between group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="cursor-pointer group-data-[collapsible=icon]:p-0!"
              tooltip="Open the sidebar"
              onClick={() => {
                if (isMobile) {
                  setOpenMobile(true);
                } else {
                  setOpen(true);
                }
              }}
            >
              <Logo className="shrink-0" />
              <span className="text-base font-semibold group-data-[collapsible=icon]:hidden">
                DAVLsoft
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
      </SidebarHeader>
      <SidebarContent>
        <WorkspaceSwitcher />
        <Navigation items={navItems} />
      </SidebarContent>
      <SidebarFooter className="gap-4">
        <ThemeSwitcher />
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
