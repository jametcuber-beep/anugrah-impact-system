import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ServerBanner from "./ServerBanner";
import { ShellProvider } from "../../lib/ShellContext";

export default function Layout() {
  return (
    <ShellProvider>
      <div className="min-h-screen bg-cream">
        <Sidebar />
        <div className="md:pl-64 print:pl-0">
          <Header />
          <main className="px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </main>
          <footer className="flex items-center justify-between border-t border-border-beige/50 px-4 py-5 text-xs text-brown-muted md:px-8 print:hidden">
            <span>© 2026 Anugrah Ministries · Grace · Impact · Care</span>
            <span className="hidden sm:inline">New Life · New Hope · New Beginnings</span>
          </footer>
        </div>
        <ServerBanner />
      </div>
    </ShellProvider>
  );
}
