import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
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
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="programs" element={<ProgramsPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="partners" element={<PartnersPage />} />
        <Route path="donations" element={<DonationsPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="updates" element={<UpdatesPage />} />
        <Route path="media" element={<MediaPage />} />
        <Route path="receipts" element={<ReceiptsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
