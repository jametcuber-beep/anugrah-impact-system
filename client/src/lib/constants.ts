import {
  LayoutDashboard,
  FolderKanban,
  Rocket,
  Users,
  HandCoins,
  Wallet,
  FileText,
  Image,
  Receipt,
  BookOpen,
  UserCog,
  Settings,
} from "lucide-react";

export const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/programs", label: "Programs", icon: FolderKanban },
  { to: "/projects", label: "Projects", icon: Rocket },
  { to: "/partners", label: "Partners", icon: Users },
  { to: "/donations", label: "Donations", icon: HandCoins },
  { to: "/expenses", label: "Expenses", icon: Wallet },
  { to: "/updates", label: "Project Updates", icon: FileText },
  { to: "/media", label: "Media Library", icon: Image },
  { to: "/receipts", label: "Receipts", icon: Receipt },
  { to: "/reports", label: "Reports", icon: BookOpen },
  { to: "/users", label: "Users", icon: UserCog },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/programs": "Programs",
  "/projects": "Projects",
  "/partners": "Partners",
  "/donations": "Donations",
  "/expenses": "Expenses",
  "/updates": "Project Updates",
  "/media": "Media Library",
  "/receipts": "Receipts",
  "/reports": "Reports",
  "/users": "Users",
  "/settings": "Settings",
};
