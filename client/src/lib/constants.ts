import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Rocket,
  HandCoins,
  BookOpen,
  Settings,
  Wallet,
  FileText,
  Image,
  Receipt,
  UserCog,
} from "lucide-react";

export const LOGO_PATH = "/logo/Anugrah logo.png";

export const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/donations", label: "Donations", icon: HandCoins },
  { to: "/partners", label: "Partners", icon: Users },
  { to: "/programs", label: "Programs", icon: FolderKanban },
  { to: "/projects", label: "Projects", icon: Rocket },
  { to: "/reports", label: "Reports", icon: BookOpen },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export const secondaryNavItems = [
  { to: "/expenses", label: "Expenses", icon: Wallet },
  { to: "/updates", label: "Updates", icon: FileText },
  { to: "/media", label: "Media", icon: Image },
  { to: "/receipts", label: "Receipts", icon: Receipt },
  { to: "/users", label: "Team", icon: UserCog },
] as const;

export const pageTitles: Record<string, string> = {
  "/": "Impact Overview",
  "/programs": "Programs",
  "/projects": "Projects",
  "/partners": "Partners",
  "/donations": "Donation Records",
  "/expenses": "Expenses",
  "/updates": "Ministry Updates",
  "/media": "Media Library",
  "/receipts": "Receipts",
  "/reports": "Reports",
  "/users": "Team",
  "/settings": "Settings",
};

export const pageDescriptions: Record<string, string> = {
  "/": "Clear view of donations, projects, and partner activity",
  "/programs": "Programs serving communities with care and clarity",
  "/projects": "Active ministry projects and funding progress",
  "/partners": "Partner activity overview and contributions",
  "/donations": "Track how every contribution supports real ministry work",
  "/expenses": "Approved ministry expenses and allocations",
  "/updates": "Recent ministry updates and field reports",
  "/media": "Photos and stories from the field",
  "/receipts": "Donation receipts issued to partners",
  "/reports": "Donation transparency reports ready to share",
  "/users": "Ministry team and admin access",
  "/settings": "Organization profile and preferences",
};
