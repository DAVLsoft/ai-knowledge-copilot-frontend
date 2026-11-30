import { Route, Routes } from "react-router-dom";

import { DocumentsPage } from "@/components/pages/DocumentsPage";
import { LoginPage } from "@/components/pages/LoginPage";
import { NotFoundPage } from "@/components/pages/NotFoundPage";
import { RegisterPage } from "@/components/pages/RegisterPage";
import { AuthTemplate } from "@/components/templates/AuthTemplate";
import { WorkspaceTemplate } from "@/components/templates/WorkspaceTemplate";
import { ROUTES } from "@/constants/routes";
import { GuestRoute } from "@/routes/GuestRoute";
import { ProtectedRoute } from "@/routes/ProtectedRoute";

export const App = () => {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route element={<AuthTemplate />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<WorkspaceTemplate />}>
          <Route path={ROUTES.documents} element={<DocumentsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
