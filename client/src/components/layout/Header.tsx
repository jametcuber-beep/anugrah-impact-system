import { Bell, ChevronDown, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { pageTitles, pageDescriptions } from "../../lib/constants";
import Button from "../ui/Button";

export default function Header() {
  const { pathname } = useLocation();
  const title = pageTitles[pathname] || "Impact Overview";
  const description = pageDescriptions[pathname];

  return (
    <header className="sticky top-0 z-20 border-b border-border-beige/50 bg-cream-soft/90 backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 px-8 py-5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-widest text-brown-muted">
            Anugrah Ministries
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">{title}</h1>
          {description && (
            <p className="mt-0.5 max-w-xl text-sm text-brown-muted">{description}</p>
          )}
        </div>

        <div className="relative mx-4 hidden max-w-sm flex-1 lg:block">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brown-muted/60" />
          <input
            type="search"
            placeholder="Search programs, donors, projects…"
            className="w-full rounded-full border border-border-beige/60 bg-cream py-2.5 pl-11 pr-4 text-sm text-charcoal outline-none transition placeholder:text-brown-muted/50 focus:border-brand-orange focus:ring-2 focus:ring-brand-gold/20"
          />
        </div>

        <div className="flex items-center gap-3">
          {pathname === "/" && (
            <Link to="/reports" className="hidden sm:block">
              <Button variant="primary">Generate Report</Button>
            </Link>
          )}
          <button type="button" className="relative rounded-full p-2.5 text-brown-muted transition hover:bg-cream-beige">
            <Bell className="h-5 w-5" strokeWidth={1.75} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-red ring-2 ring-cream-soft" />
          </button>
          <button type="button" className="flex items-center gap-3 rounded-full border border-border-beige/50 bg-cream-soft py-1.5 pl-1.5 pr-3 transition hover:shadow-warm">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-red to-brand-orange text-xs font-bold text-white">
              AM
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-charcoal">Ministry Admin</p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-brown-muted">Operations</p>
            </div>
            <ChevronDown className="h-4 w-4 text-brown-muted" />
          </button>
        </div>
      </div>
    </header>
  );
}
