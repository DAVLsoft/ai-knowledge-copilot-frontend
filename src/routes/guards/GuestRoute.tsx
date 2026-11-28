import { useAuthStore } from "@/stores/authStore";
import { Navigate, Outlet } from "react-router-dom";

const GuestRoute = () => {
  const accessToken = useAuthStore((state) => state.accessToken);

  if (accessToken) return <Navigate to="/workspace/dashboard" replace />;

  return <Outlet />;
};

export default GuestRoute;
