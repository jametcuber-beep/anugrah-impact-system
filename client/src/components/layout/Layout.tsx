import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ServerBanner from "./ServerBanner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="px-8 py-6">
          <Outlet />
        </main>
        <footer className="flex items-center justify-between border-t border-slate-200 px-8 py-4 text-xs text-slate-400">
          <span>© 2026 Anugrah Foundation</span>
        </footer>
      </div>
      <ServerBanner />
    </div>
  );
}
