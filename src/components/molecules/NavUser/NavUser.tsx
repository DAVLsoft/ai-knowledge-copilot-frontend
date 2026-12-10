import { ChevronsUpDown, LogOut } from "lucide-react";
import { useState } from "react";

import { LogoutDialog } from "@/components/molecules/LogoutDialog";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import type { User } from "@/types/user";

type Props = {
  user: User | null;
};

export const NavUser = ({ user }: Props) => {
  const { isMobile } = useSidebar();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <SidebarMenuButton
                  size="lg"
                  className="group-data-[collapsible=icon]:p-0! data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
                  tooltip="Profile"
                />
              }
            >
              <Avatar className="size-8 rounded-lg">
                <AvatarImage src="/avatar.png" alt="Avatar image" />
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium group-data-[collapsible=icon]:hidden">
                  {user?.username}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--anchor-width) max-w-38.25 rounded-lg p-0"
              side={isMobile ? "bottom" : "right"}
              align="center"
              sideOffset={14}
            >
              <DropdownMenuItem
                onClick={() => setIsLogoutDialogOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="stroke-destructive" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      <LogoutDialog
        isLogoutDialogOpen={isLogoutDialogOpen}
        setIsLogoutDialogOpen={setIsLogoutDialogOpen}
      />
    </>
  );
};
