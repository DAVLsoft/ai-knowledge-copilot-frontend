import { X } from "lucide-react";
import { useState } from "react";

import { ApiError } from "@/api/apiError";
import { logout } from "@/api/authAPI";
import { broadcastLogout } from "@/api/authSync";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { useAuthStore } from "@/stores/authStore";

type Props = {
  isLogoutDialogOpen: boolean;
  setIsLogoutDialogOpen: (value: boolean) => void;
};

export const LogoutDialog = ({
  isLogoutDialogOpen,
  setIsLogoutDialogOpen,
}: Props) => {
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();

      toast.add({
        title: "Successfully logged out!",
        type: "success",
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.add({
          title: "Successfully logged out!",
          type: "success",
        });
      } else {
        toast.add({
          title: "Logged out locally",
          description:
            error instanceof Error
              ? error.message
              : "Server logout failed, but your local session was cleared.",
          type: "error",
        });
      }
    } finally {
      setIsLogoutDialogOpen(false);
      setIsLoggingOut(false);
      useAuthStore.getState().logout();
      broadcastLogout();
    }
  };
  return (
    <Dialog
      open={isLogoutDialogOpen}
      onOpenChange={(open) => {
        if (!isLoggingOut) setIsLogoutDialogOpen(open);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-w-md gap-0 overflow-hidden p-0"
      >
        <DialogHeader className="relative border-b px-6 py-6 pr-16">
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
            disabled={isLoggingOut}
            onClick={() => setIsLogoutDialogOpen(false)}
          >
            <X aria-hidden="true" />
          </Button>
        </DialogHeader>
        <DialogFooter className="flex justify-end gap-2 bg-muted px-6 py-6 md:pb-4.25">
          <Button
            className="rounded-lg main:border-border main:bg-background main:hover:bg-muted"
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoggingOut}
            onClick={() => setIsLogoutDialogOpen(false)}
          >
            Cancel
          </Button>
          <Button
            className="rounded-lg main:bg-[image:var(--primary-gradient)] main:hover:brightness-95"
            type="button"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? "Logging out..." : "Log out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
