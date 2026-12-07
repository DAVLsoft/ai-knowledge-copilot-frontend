import { Navigate, Outlet, useLocation } from "react-router-dom";

import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/stores/authStore";

type RedirectLocationState = {
  from?: {
    pathname?: string;
    search?: string;
    hash?: string;
  };
};

const getRedirectTarget = (state: unknown): string => {
  const from = (state as RedirectLocationState | null)?.from;
  const pathname = from?.pathname;

  if (
    typeof pathname === "string" &&
    pathname.startsWith("/") &&
    !pathname.startsWith("//") &&
    pathname !== ROUTES.login &&
    pathname !== ROUTES.register
  ) {
    return `${pathname}${from?.search ?? ""}${from?.hash ?? ""}`;
  }

  return ROUTES.documents;
};

export const GuestRoute = () => {
  const status = useAuthStore((state) => state.status);
  const location = useLocation();

  if (status === "loading") {
    return (
      <main className="flex h-screen items-center justify-center">
        <Spinner className="size-12" />
      </main>
    );
  }

  if (status === "authenticated")
    return <Navigate to={getRedirectTarget(location.state)} replace />;

  return <Outlet />;
};
