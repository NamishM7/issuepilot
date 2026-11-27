
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Issues from "./pages/Issues";
import IssueDetails from "./pages/IssueDetails";
import Dashboard from "./pages/Dashboard";
import PlaceholderPage from "./pages/PlaceholderPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/issues"
          element={<Issues />}
        />

        <Route
          path="/issues/:issueId"
          element={<IssueDetails />}
        />

        <Route
          path="/analytics"
          element={
            <PlaceholderPage
              title="Analytics"
              description="Explore repository insights and issue metrics."
            />
          }
        />

        <Route
          path="/labels"
          element={
            <PlaceholderPage
              title="Labels"
              description="Explore issue labels and their distribution."
            />
          }
        />

        <Route
          path="/sync-history"
          element={
            <PlaceholderPage
              title="Sync History"
              description="View GitHub synchronization activity."
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
