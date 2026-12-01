import { Navigate, Outlet } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

export const GuestRoute = () => {
  const status = useAuthStore((state) => state.status);

  if (status === "loading") {
    <main className="flex h-screen items-center justify-center">
      <Spinner className="size-12" />
    </main>;
  }

  if (status === "authenticated")
    return <Navigate to={ROUTES.documents} replace />;

  return <Outlet />;
};
