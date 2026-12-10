import { Pin, History, PencilLine, File, BookOpen } from "lucide-react";
import * as React from "react";
import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";

import { ApiError } from "@/api/apiError";
import { getChatSessions } from "@/api/chatsApi";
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

interface HistoryNavItem {
  id: string;
  title: string;
  url: string;
  disabled?: boolean;
}

interface HistoryNavState {
  workspaceId?: string;
  items: HistoryNavItem[];
  message?: string;
}

const data = {
  navMain: [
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
  ],
};

export const AppSidebar = ({
  ...props
}: React.ComponentProps<typeof Sidebar>) => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { pathname } = useLocation();
  const [historyState, setHistoryState] = useState<HistoryNavState>({
    items: [],
  });

  useEffect(() => {
    let active = true;

    if (!workspaceId) return undefined;

    const loadHistory = () => {
      getChatSessions(workspaceId)
        .then((sessions) => {
          if (!active) return;

          const items = sessions
            .toSorted(
              (first, second) =>
                Date.parse(second.updated_at) - Date.parse(first.updated_at),
            )
            .map((session) => ({
              id: session.id,
              title:
                session.title.length > 48
                  ? `${session.title.slice(0, 45)}...`
                  : session.title,
              url: `${ROUTES.workspaceChat(workspaceId)}?chatId=${encodeURIComponent(session.id)}`,
            }));

          setHistoryState({
            workspaceId,
            items,
            message: items.length === 0 ? "No chat history yet." : undefined,
          });
        })
        .catch((error: unknown) => {
          if (!active) return;

          setHistoryState({
            workspaceId,
            items: [],
            message:
              error instanceof ApiError || error instanceof Error
                ? error.message
                : "Unable to load chat history.",
          });
        });
    };

    const handleHistoryUpdated = (event: Event) => {
      const { detail } = event as CustomEvent<{ workspaceId: string }>;
      if (detail.workspaceId === workspaceId) loadHistory();
    };

    loadHistory();
    window.addEventListener("app:chat-sessions-updated", handleHistoryUpdated);

    return () => {
      active = false;
      window.removeEventListener(
        "app:chat-sessions-updated",
        handleHistoryUpdated,
      );
    };
  }, [workspaceId]);

  const displayedHistoryItems =
    historyState.workspaceId === workspaceId
      ? historyState.items
      : [
          {
            id: "history-loading",
            title: workspaceId
              ? "Loading chat history..."
              : "Select a workspace to see history",
            url: "#",
            disabled: true,
          },
        ];
  const historyMessage =
    historyState.workspaceId === workspaceId ? historyState.message : undefined;
  const workspaceChatUrl = workspaceId
    ? ROUTES.workspaceChat(workspaceId)
    : undefined;
  const navItems = data.navMain.map((item) => {
    if (item.title === "History") {
      return {
        ...item,
        isActive: Boolean(workspaceChatUrl) && pathname === workspaceChatUrl,
        items: historyMessage
          ? [
              {
                id: `history-message-${workspaceId ?? "none"}`,
                title: historyMessage,
                url: "#",
                disabled: true,
              },
            ]
          : displayedHistoryItems,
      };
    }

    if (!workspaceId) return item;
    if (item.title === "Documents") {
      return { ...item, url: ROUTES.workspaceDocuments(workspaceId) };
    }
    if (item.title === "New Chat") {
      return { ...item, url: ROUTES.workspaceChat(workspaceId) };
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
