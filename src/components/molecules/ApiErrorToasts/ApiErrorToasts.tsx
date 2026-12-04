import { useEffect } from "react";

import type { ApiError } from "@/api/apiError";
import { useToastManager } from "@/components/ui/toast";

const getToastTitle = (error: ApiError) => {
  if (error.code === "AUTH_SESSION_EXPIRED") {
    return "Session expired";
  }

  if (error.status !== null && error.status >= 500) {
    return "Server error";
  }

  if (error.status === 429) {
    return "Too many requests";
  }

  if (error.status === 403) {
    return "Access denied";
  }

  if (error.status === 404) {
    return "Not found";
  }

  if (error.status === null) {
    return "Connection error";
  }

  return "Request failed";
};

export const ApiErrorToasts = () => {
  const toastManager = useToastManager();

  useEffect(() => {
    const handleApiError = (event: Event) => {
      const error = (event as CustomEvent<ApiError>).detail;

      toastManager.add({
        title: getToastTitle(error),
        description: error.message,
        type: "error",
      });
    };

    window.addEventListener("app:api-error", handleApiError);

    return () => {
      window.removeEventListener("app:api-error", handleApiError);
    };
  }, [toastManager]);

  return null;
};
