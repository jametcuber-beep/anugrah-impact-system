import { createContext, createElement, useContext, useState, type ReactNode } from "react";
import { LOGO_PATH } from "./constants";

interface ShellState {
  sidebarOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
  toggleSidebar: () => void;
  logoUrl: string;
  setLogoUrl: (url: string) => void;
}

const ShellContext = createContext<ShellState | null>(null);

export function ShellProvider({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState(LOGO_PATH);
  const value: ShellState = {
    sidebarOpen,
    openSidebar: () => setSidebarOpen(true),
    closeSidebar: () => setSidebarOpen(false),
    toggleSidebar: () => setSidebarOpen((v) => !v),
    logoUrl,
    setLogoUrl,
  };
  return createElement(ShellContext.Provider, { value }, children);
}

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used within ShellProvider");
  return ctx;
}
