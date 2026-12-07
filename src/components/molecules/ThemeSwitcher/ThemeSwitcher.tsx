import { MonitorIcon, MoonIcon, SunIcon, type LucideIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSidebar } from "@/components/ui/sidebar-context";
import { useTheme } from "@/hooks/use-theme";
import { isTheme, type Theme } from "@/providers/theme-context";

type ThemeOption = {
  label: Theme;
  name: string;
  icon: LucideIcon;
};

const THEMES: readonly ThemeOption[] = [
  {
    label: "main",
    name: "Main",
    icon: MonitorIcon,
  },
  {
    label: "light",
    name: "Light",
    icon: SunIcon,
  },
  {
    label: "dark",
    name: "Dark",
    icon: MoonIcon,
  },
];

export const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();
  const { isMobile } = useSidebar();

  const themeData = THEMES.find(({ label }) => theme === label) ?? THEMES[0];
  const ActiveIcon = themeData.icon;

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
              />
            }
          >
            <ActiveIcon className="size-4 shrink-0" aria-hidden="true" />
            <span className="flex-1 truncate text-start group-data-[collapsible=icon]:hidden">
              Theme
            </span>
            <span className="truncate group-data-[collapsible=icon]:hidden">
              {themeData.name}
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--anchor-width) max-w-38.25 rounded-lg p-1"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={14}
          >
            <DropdownMenuRadioGroup
              value={theme}
              onValueChange={(value) => {
                if (isTheme(value)) {
                  setTheme(value);
                }
              }}
            >
              {THEMES.map((item) => {
                const ItemIcon = item.icon;

                return (
                  <DropdownMenuRadioItem key={item.label} value={item.label}>
                    <ItemIcon className="size-4 shrink-0" aria-hidden="true" />
                    {item.name}
                  </DropdownMenuRadioItem>
                );
              })}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
};
