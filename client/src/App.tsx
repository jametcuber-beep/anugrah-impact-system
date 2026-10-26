import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { ProtectedRoute, RoleRoute } from "./components/auth/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import SetupPage from "./pages/SetupPage";
import WelcomePage from "./pages/WelcomePage";
import ResetPage from "./pages/ResetPage";
import DashboardPage from "./pages/DashboardPage";
import ProgramsPage from "./pages/ProgramsPage";
import ProjectsPage from "./pages/ProjectsPage";
import PartnersPage from "./pages/PartnersPage";
import DonationsPage from "./pages/DonationsPage";
import ExpensesPage from "./pages/ExpensesPage";
import UpdatesPage from "./pages/UpdatesPage";
import MediaPage from "./pages/MediaPage";
import ReceiptsPage from "./pages/ReceiptsPage";
import ReportsPage from "./pages/ReportsPage";
import UsersPage from "./pages/UsersPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/setup" element={<SetupPage />} />
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/reset" element={<ResetPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route element={<RoleRoute roles={["Super Admin", "Admin Staff", "Programs Staff", "Partner"]} />}>
            <Route path="programs" element={<ProgramsPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="updates" element={<UpdatesPage />} />
            <Route path="media" element={<MediaPage />} />
          </Route>
          <Route element={<RoleRoute roles={["Super Admin", "Admin Staff", "Finance Staff", "Partner"]} />}>
            <Route path="donations" element={<DonationsPage />} />
            <Route path="receipts" element={<ReceiptsPage />} />
          </Route>
          <Route element={<RoleRoute roles={["Super Admin", "Admin Staff", "Finance Staff"]} />}>
            <Route path="partners" element={<PartnersPage />} />
            <Route path="expenses" element={<ExpensesPage />} />
          </Route>
          <Route element={<RoleRoute roles={["Super Admin"]} />}>
            <Route path="users" element={<UsersPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
