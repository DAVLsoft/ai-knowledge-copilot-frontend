import {
  CheckIcon,
  CloudIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
} from "lucide-react";
import { useState } from "react";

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
import { useTheme } from "@/hooks/use-theme";
import type { Theme } from "@/providers/theme-context";

export const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const { isMobile } = useSidebar();
  const [, setIsThemeDialogOpen] = useState(false);

  const THEMES = [
    {
      label: "system",
      name: "System",
      icon: <MonitorIcon className="size-4 shrink-0" aria-hidden="true" />,
    },
    {
      label: "light",
      name: "Light",
      icon: <SunIcon className="size-4 shrink-0" aria-hidden="true" />,
    },
    {
      label: "dark",
      name: "Dark",
      icon: <MoonIcon className="size-4 shrink-0" aria-hidden="true" />,
    },
    {
      label: "gray",
      name: "Gray",
      icon: <CloudIcon className="size-4 shrink-0" aria-hidden="true" />,
    },
  ];

  const themeData = THEMES.find(({ label }) => theme === label);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-sm transition-colors group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hover:bg-transparent group-data-[collapsible=icon]:hover:text-sidebar-foreground"
                tooltip="Theme"
              >
                {themeData?.icon}
                <span className="flex-1 truncate text-start group-data-[collapsible=icon]:hidden">
                  Theme
                </span>
                <span className="truncate group-data-[collapsible=icon]:hidden">
                  {themeData?.name}
                </span>
              </SidebarMenuButton>
            }
            className="w-full"
          ></DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--anchor-width) max-w-38.25 rounded-lg p-0"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={14}
          >
            {THEMES.map((item) => (
              <DropdownMenuItem
                onClick={() => {
                  setTheme(item.label as Theme);
                  setIsThemeDialogOpen(false);
                }}
                className="justify-between"
                key={item.label}
              >
                <div className="flex items-center gap-1.5">
                  {item.icon}
                  {item.name}
                </div>
                {item.label === theme && <CheckIcon />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
