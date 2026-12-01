import { Navigate, Outlet } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/stores/authStore";

export const ProtectedRoute = () => {
  const status = useAuthStore((state) => state.status);

  if (status === "loading") {
    return (
      <main className="flex h-screen items-center justify-center">
        <Spinner className="size-12" />
      </main>
    );
  }

  if (status === "unauthenticated") return <Navigate to="/login" replace />;

  return <Outlet />;
};
