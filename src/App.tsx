import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import WorkspaceLayout from "./components/templates/WorkspaceLayout";
import { DocumentsPage } from "./components/pages/DocumentsPage";
import sampleDocuments from "./api/documents.json";

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<WorkspaceLayout />}>
          <Route index element={<Navigate to="/documents" replace />} />
          <Route
            path="documents"
            element={<DocumentsPage documents={sampleDocuments} />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
