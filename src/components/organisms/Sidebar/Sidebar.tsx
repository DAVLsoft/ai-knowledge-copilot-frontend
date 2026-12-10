import { BookOpen, File, History, PencilLine } from "lucide-react";
import * as React from "react";
import { useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";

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
import { useChatStore } from "@/stores/chatStore";

interface HistoryNavItem {
  id: string;
  title: string;
  url: string;
  disabled?: boolean;
}

const MAX_HISTORY_TITLE_LENGTH = 48;

const formatHistoryTitle = (title: string): string =>
  title.length > MAX_HISTORY_TITLE_LENGTH
    ? `${title.slice(0, MAX_HISTORY_TITLE_LENGTH - 3)}...`
    : title;

const NAV_ITEMS = [
  {
    title: "Documents",
    url: ROUTES.workspaces,
    icon: File,
  },
  {
    title: "New Chat",
    url: ROUTES.workspaces,
    icon: PencilLine,
  },
  {
    title: "History",
    url: "#",
    icon: History,
    isActive: false,
    items: [],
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
];

export const AppSidebar = ({
  ...props
}: React.ComponentProps<typeof Sidebar>) => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { pathname, search } = useLocation();
  const chatSessionsEntry = useChatStore((state) =>
    workspaceId ? state.sessionsByWorkspace[workspaceId] : undefined,
  );

  useEffect(() => {
    if (!workspaceId) return;

    useChatStore
      .getState()
      .fetchSessions(workspaceId)
      .catch(() => undefined);
  }, [workspaceId]);

  const getHistoryItems = (): HistoryNavItem[] => {
    if (!workspaceId) {
      return [
        {
          id: "history-no-workspace",
          title: "Select a workspace to see history",
          url: "#",
          disabled: true,
        },
      ];
    }

    if (!chatSessionsEntry || chatSessionsEntry.status === "loading") {
      return [
        {
          id: "history-loading",
          title: "Loading chat history...",
          url: "#",
          disabled: true,
        },
      ];
    }

    if (chatSessionsEntry.status === "error") {
      return [
        {
          id: `history-error-${workspaceId}`,
          title: chatSessionsEntry.error ?? "Unable to load chat history.",
          url: "#",
          disabled: true,
        },
      ];
    }

    if (chatSessionsEntry.sessions.length === 0) {
      return [
        {
          id: `history-empty-${workspaceId}`,
          title: "No chat history yet.",
          url: "#",
          disabled: true,
        },
      ];
    }

    return chatSessionsEntry.sessions.map((session) => ({
      id: session.id,
      title: formatHistoryTitle(session.title),
      url: `${ROUTES.workspaceChat(workspaceId)}?chatId=${encodeURIComponent(session.id)}`,
    }));
  };

  const hasSelectedChat = new URLSearchParams(search).has("chatId");
  const workspaceDocumentsUrl = workspaceId
    ? ROUTES.workspaceDocuments(workspaceId)
    : undefined;
  const workspaceChatUrl = workspaceId
    ? ROUTES.workspaceChat(workspaceId)
    : undefined;

  const navItems = NAV_ITEMS.map((item) => {
    if (item.title === "History") {
      return {
        ...item,
        isActive:
          Boolean(workspaceChatUrl) &&
          pathname === workspaceChatUrl &&
          hasSelectedChat,
        items: getHistoryItems(),
      };
    }

    if (!workspaceId) return item;

    if (item.title === "Documents" && workspaceDocumentsUrl) {
      return {
        ...item,
        url: workspaceDocumentsUrl,
        isActive: pathname === workspaceDocumentsUrl,
      };
    }

    if (item.title === "New Chat" && workspaceChatUrl) {
      return {
        ...item,
        url: workspaceChatUrl,
        isActive: pathname === workspaceChatUrl && !hasSelectedChat,
      };
    }

    return item;
  });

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
