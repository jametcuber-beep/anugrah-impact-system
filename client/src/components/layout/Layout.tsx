import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ServerBanner from "./ServerBanner";

export default function Layout() {
  return (
    <div className="min-h-screen bg-cream">
      <Sidebar />
      <div className="pl-64">
        <Header />
        <main className="px-8 py-8">
          <Outlet />
        </main>
        <footer className="flex items-center justify-between border-t border-border-beige/50 px-8 py-5 text-xs text-brown-muted">
          <span>© 2026 Anugrah Ministries · Grace · Impact · Care</span>
          <span className="hidden sm:inline">New Life · New Hope · New Beginnings</span>
        </footer>
      </div>
      <ServerBanner />
    </div>
  );
}
