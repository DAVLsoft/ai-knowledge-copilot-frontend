import { Pin, History, PencilLine, File, BookOpen } from "lucide-react";
import * as React from "react";
import { Link, useParams } from "react-router-dom";

import { Logo } from "@/components/atoms/Logo";
import { Navigation } from "@/components/molecules/Navigation";
import { NavUser } from "@/components/molecules/NavUser";
import { ThemeSwitcher } from "@/components/molecules/ThemeSwitcher";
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
import { ROUTES } from "@/constants/routes";

const data = {
  user: {
    name: "User1234",
  },
  navMain: [
    {
      title: "Documents",
      url: ROUTES.documents,
      icon: File,
    },
    {
      title: "New Chat",
      url: ROUTES.chat,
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
  const navItems = data.navMain.map((item) => {
    if (!workspaceId) return item;

    if (item.title === "Documents") {
      return { ...item, url: ROUTES.workspaceDocuments(workspaceId) };
    }

    if (item.title === "New Chat") {
      return { ...item, url: ROUTES.workspaceChat(workspaceId) };
    }

    return item;
  });

  return (
    <Sidebar className="bg-sidebar py-6" {...props}>
      <SidebarHeader className="flex flex-row justify-between group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link to="/" aria-label="DAVLsoft" />}
              className="group-data-[collapsible=icon]:p-0!"
              tooltip="Open the sidebar"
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
        <Navigation items={navItems} />
      </SidebarContent>
      <SidebarFooter className="gap-4">
        <ThemeSwitcher />
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
