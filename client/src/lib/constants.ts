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
import type { Role } from "./api";

export const LOGO_PATH = "/logo/Anugrah logo.png";

/** Product roles. Access is decided after login — not by a separate URL per role. */
export const ROLES = ["Super Admin", "Admin Staff", "Programs Staff", "Finance Staff", "Partner"] as const;

const all: Role[] = ["Super Admin", "Admin Staff", "Programs Staff", "Finance Staff", "Partner"];
const programPages: Role[] = ["Super Admin", "Admin Staff", "Programs Staff", "Partner"];
const financePages: Role[] = ["Super Admin", "Admin Staff", "Finance Staff", "Partner"];
const financeOps: Role[] = ["Super Admin", "Admin Staff", "Finance Staff"];
const superAdmin: Role[] = ["Super Admin"];

export const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, roles: all },
  { to: "/donations", label: "Donations", icon: HandCoins, roles: financePages },
  { to: "/partners", label: "Partners", icon: Users, roles: financeOps },
  { to: "/programs", label: "Programs", icon: FolderKanban, roles: programPages },
  { to: "/projects", label: "Projects", icon: Rocket, roles: programPages },
  { to: "/reports", label: "Reports", icon: BookOpen, roles: all },
  { to: "/settings", label: "Settings", icon: Settings, roles: superAdmin },
] as const;

export const secondaryNavItems = [
  { to: "/expenses", label: "Expenses", icon: Wallet, roles: financeOps },
  { to: "/updates", label: "Updates", icon: FileText, roles: programPages },
  { to: "/media", label: "Media", icon: Image, roles: programPages },
  { to: "/receipts", label: "Receipts", icon: Receipt, roles: financePages },
  { to: "/users", label: "Team", icon: UserCog, roles: superAdmin },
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
