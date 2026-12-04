import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

export const ProtectedRoute = () => {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === "loading") {
    return (
      <main className="flex h-screen items-center justify-center">
        <Spinner className="size-12" />
      </main>
    );
  }

  if (status === "unauthenticated")
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />;

  return <Outlet />;
};
