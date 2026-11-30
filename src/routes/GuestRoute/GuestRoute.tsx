import { Navigate, Outlet } from "react-router-dom";

import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

export const GuestRoute = () => {
  const accessToken = useAuthStore((state) => state.accessToken);

  if (accessToken) return <Navigate to={ROUTES.documents} replace />;

  return <Outlet />;
};
