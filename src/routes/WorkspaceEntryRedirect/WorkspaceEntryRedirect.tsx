import { Navigate } from "react-router-dom";

import { ROUTES } from "@/constants/routes";
import { useWorkspaceStore } from "@/stores/workspaceStore";

export const WorkspaceEntryRedirect = () => {
  const workspaces = useWorkspaceStore((state) => state.workspaces);

  if (workspaces.length === 1) {
    // Check documents here
    return (
      <Navigate to={ROUTES.workspaceDocuments(workspaces[0].id)} replace />
    );
  }

  return <Navigate to={ROUTES.workspaces} replace />;
};
