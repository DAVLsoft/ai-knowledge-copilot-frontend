import { ChevronRight, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

interface NavigationItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    id?: string;
    title: string;
    url: string;
    disabled?: boolean;
  }[];
}

const isSubItemActive = (
  pathname: string,
  search: string,
  subItemUrl: string,
): boolean => {
  if (!subItemUrl || subItemUrl === "#") return false;

  const [targetPathname, targetQuery = ""] = subItemUrl.split("?");
  if (pathname !== targetPathname) return false;

  if (!targetQuery) return true;

  const currentParams = new URLSearchParams(search);
  const targetParams = new URLSearchParams(targetQuery);

  for (const [key, value] of targetParams.entries()) {
    if (currentParams.get(key) !== value) {
      return false;
    }
  }

  return true;
};

const NavigationGroup = ({
  item,
  pathname,
  search,
}: {
  item: NavigationItem & { items: NonNullable<NavigationItem["items"]> };
  pathname: string;
  search: string;
}) => {
  const isActive = Boolean(item.isActive);
  const [open, setOpen] = useState(isActive);
  const [prevIsActive, setPrevIsActive] = useState(isActive);

  if (isActive !== prevIsActive) {
    setPrevIsActive(isActive);
    if (isActive) {
      setOpen(true);
    }
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger render={<SidebarMenuButton tooltip={item.title} />}>
          {item.icon && <item.icon />}
          <span>{item.title}</span>
          <ChevronRight className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90" />
        </CollapsibleTrigger>
        <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-in-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none [&[hidden]:not([hidden='until-found'])]:hidden">
          <SidebarMenuSub>
            {item.items.map((subItem) => (
              <SidebarMenuSubItem key={subItem.id ?? subItem.title}>
                {subItem.disabled ? (
                  <SidebarMenuSubButton
                    aria-disabled="true"
                    tabIndex={-1}
                    title={subItem.title}
                  >
                    <span>{subItem.title}</span>
                  </SidebarMenuSubButton>
                ) : (
                  <SidebarMenuSubButton
                    render={<NavLink to={subItem.url} title={subItem.title} />}
                    isActive={isSubItemActive(pathname, search, subItem.url)}
                  >
                    <span>{subItem.title}</span>
                  </SidebarMenuSubButton>
                )}
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
};

export const Navigation = ({ items }: { items: NavigationItem[] }) => {
  const { pathname, search } = useLocation();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => {
          if (!item.items?.length) {
            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  render={<NavLink to={item.url} aria-label={item.title} />}
                  isActive={item.isActive ?? pathname === item.url}
                  tooltip={item.title}
                >
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          }

          return (
            <NavigationGroup
              key={item.title}
              item={{ ...item, items: item.items }}
              pathname={pathname}
              search={search}
            />
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
};
