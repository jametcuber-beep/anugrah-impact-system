import { Bell, ChevronDown, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { pageTitles } from "../../lib/constants";

export default function Header() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || "Dashboard";
  const breadcrumb = pathname === "/" ? "Dashboard" : title;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 px-8 py-4">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
            Anugrah · Admin / {breadcrumb}
          </p>
          <h1 className="font-serif text-2xl font-bold text-slate-900">{title}</h1>
        </div>

        <div className="relative mx-4 hidden max-w-md flex-1 md:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search programs, projects, partners..."
            className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-slate-300 focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-4">
          <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400" />
          </button>
          <button className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-white">
              AU
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-900">Admin User</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Super Admin</p>
            </div>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </div>
    </header>
  );
}
