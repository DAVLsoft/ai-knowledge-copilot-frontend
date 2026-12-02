import { Sun } from "lucide-react";

import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";
import { useTheme } from "@/hooks/use-theme";

export const Theme = () => {
  const { theme, setTheme } = useTheme();
  const isLightMode = theme === "light";

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <button
          type="button"
          onClick={() => setTheme(isLightMode ? "dark" : "light")}
          aria-pressed={isLightMode}
          className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hover:bg-transparent group-data-[collapsible=icon]:hover:text-sidebar-foreground"
        >
          <Sun className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate text-start group-data-[collapsible=icon]:hidden">
            Theme
          </span>
          <span className="truncate group-data-[collapsible=icon]:hidden">
            {isLightMode ? "Light" : "Dark"}
          </span>
        </button>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
