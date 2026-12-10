import { Navigate } from "react-router-dom";

import { ROUTES } from "@/constants/routes";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export const WorkspaceEntryRedirect = () => {
  const workspaces = useWorkspaceStore((state) => state.workspaces);

  if (workspaces.length === 1) {
    return <Navigate to={ROUTES.workspaceDefault(workspaces[0])} replace />;
  }

  return <Navigate to={ROUTES.workspaces} replace />;
};
