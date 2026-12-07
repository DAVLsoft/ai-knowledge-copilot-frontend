import { useEffect, useRef } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { getCurrentUser } from "@/api/authAPI";
import { DocumentsPage } from "@/components/pages/DocumentsPage";
import { LoginPage } from "@/components/pages/LoginPage";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { RegisterPage } from "@/components/pages/RegisterPage";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { WorkspaceTemplate } from "@/components/templates/WorkspaceTemplate";
import { ROUTES } from "@/constants/routes";
import { GuestRoute } from "@/routes/GuestRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { WorkspaceDocumentsRedirect } from "@/routes/WorkspaceDocumentsRedirect";
import { useAuthStore } from "@/stores/authStore";

import { NewChatPage } from "./components/pages/NewChatPage/NewChatPage";

export const App = () => {
  const logout = useAuthStore((state) => state.logout);
  const bootstrapRequest = useRef<ReturnType<typeof getCurrentUser> | null>(
    null,
  );

  useEffect(() => {
    let cancelled = false;

    bootstrapRequest.current ??= getCurrentUser();

    // eslint-disable-next-line no-void
    void bootstrapRequest.current
      .then((user) => {
        if (cancelled) return;

        useAuthStore.getState().setUser(user);
        useAuthStore.getState().setStatus("authenticated");
      })
      .catch(() => {
        if (!cancelled) logout();
      });

    return () => {
      cancelled = true;
    };
  }, [logout]);

  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route
          path={ROUTES.home}
          element={<Navigate to={ROUTES.login} replace />}
        />
        <Route element={<AuthTemplate />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceTemplate />}>
          <Route
            path={ROUTES.documents}
            element={<WorkspaceDocumentsRedirect />}
          />
          <Route
            path={ROUTES.workspaceDocumentsPattern}
            element={<DocumentsPage />}
          />
          <Route path={ROUTES.chat} element={<NewChatPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
