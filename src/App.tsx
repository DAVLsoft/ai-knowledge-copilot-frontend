import { Route, Routes } from "react-router-dom";
import { LoginPage } from "./components/pages/LoginPage";
import { RegisterPage } from "./components/pages/RegisterPage";
import ProtectedRoute from "./routes/guards/ProtectedRoute";
import { AuthTemplate } from "./components/templates/AuthTemplate";
import GuestRoute from "./routes/guards/GuestRoute";
import { ROUTES } from "./constants/routes";
import NotFoundPage from "./components/pages/NotFoundPage/NotFoundPage";

const App = () => {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route element={<AuthTemplate />}>
          <Route path={ROUTES.login} element={<LoginPage />} />
          <Route path={ROUTES.register} element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        {/*<Route element={<WorkspaceTemplate />}>
          <Route path="/workspace/dashboard" element={<DashboardPage />} />
        </Route>*/}
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;
