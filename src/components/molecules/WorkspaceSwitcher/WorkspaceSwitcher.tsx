import { ChevronRightIcon, LayersIcon, LayoutGridIcon } from "lucide-react";
import { Link } from "react-router-dom";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { ROUTES } from "@/constants/routes";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export const WorkspaceSwitcher = () => {
  const workspaces = useWorkspaceStore((state) => state.workspaces);
  const currentWorkspace = useWorkspaceStore((state) => state.currentWorkspace);

  const visibleWorkspaces = workspaces
    .filter(({ id }) => id !== currentWorkspace?.id)
    .slice(0, 3);

  return (
    <SidebarGroup>
      <SidebarMenu>
        <Collapsible defaultOpen={false} className="group/collapsible">
          <SidebarMenuItem>
            <CollapsibleTrigger
              render={<SidebarMenuButton tooltip="Workspaces" />}
            >
              <LayersIcon aria-hidden="true" />
              <span>Workspaces</span>
              <ChevronRightIcon
                className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90"
                aria-hidden="true"
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-in-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none [&[hidden]:not([hidden='until-found'])]:hidden">
              <SidebarMenuSub>
                {visibleWorkspaces.map((workspace) => (
                  <SidebarMenuSubItem key={workspace.id}>
                    <SidebarMenuSubButton
                      render={
                        <Link
                          to={ROUTES.workspaceDefault(workspace)}
                          onClick={() =>
                            useWorkspaceStore
                              .getState()
                              .setCurrentWorkspace(workspace)
                          }
                        />
                      }
                    >
                      <span>{workspace.name}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton
                    render={<Link to={ROUTES.workspaces} />}
                  >
                    <LayoutGridIcon aria-hidden="true" />
                    <span>Manage workspaces</span>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  );
};
