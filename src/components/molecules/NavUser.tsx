import { useState } from "react";
import { ChevronsUpDown, LogOut, X } from "lucide-react";

import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";

export function NavUser({
  user,
}: {
  user: {
    name: string;
  };
}) {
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
                />
              }
            >
              <Avatar className="size-8 rounded-lg">
                <AvatarImage src="./avatar.png" alt="Avatar image" />
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium group-data-[collapsible=icon]:hidden">
                  {user.name}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--anchor-width) max-w-38.25 rounded-lg p-0"
              side={isMobile ? "bottom" : "right"}
              align="end"
            >
              <DropdownMenuItem onClick={() => setIsLogoutDialogOpen(true)}>
                <LogOut />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="max-w-md gap-0 p-0">
          <header className="relative border-b px-6 py-6 pr-16">
            <DialogTitle className="mb-2 md:text-lg">
              Log out of your account?
            </DialogTitle>
            <DialogDescription className="text-sm md:text-sm">
              You can return at any time by logging in again
            </DialogDescription>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4"
              aria-label="Close dialog"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              <X aria-hidden="true" />
            </Button>
          </header>
          <footer className="flex justify-end gap-2 bg-muted/40 px-6 py-6 md:pb-4.25">
            <Button
              className="rounded-lg"
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded-lg"
              type="button"
              size="sm"
              onClick={() => setIsLogoutDialogOpen(false)}
            >
              Log out
            </Button>
          </footer>
        </DialogContent>
      </Dialog>
    </>
  );
}
