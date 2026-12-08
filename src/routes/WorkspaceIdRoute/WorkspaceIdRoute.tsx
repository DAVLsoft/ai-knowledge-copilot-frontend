import { Navigate, Outlet, useParams } from "react-router-dom";

import { ROUTES } from "@/constants/routes";
import { isWorkspaceId } from "@/utils/workspaceId";

interface WorkspaceIdRouteProps {
  destination: "documents" | "chat";
}

export const WorkspaceIdRoute = ({ destination }: WorkspaceIdRouteProps) => {
  const { workspaceId } = useParams<{ workspaceId: string }>();

  if (!isWorkspaceId(workspaceId)) {
    const target = destination === "chat" ? ROUTES.chat : ROUTES.documents;
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
};
