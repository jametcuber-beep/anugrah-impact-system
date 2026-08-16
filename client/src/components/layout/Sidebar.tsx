import { NavLink } from "react-router-dom";
import { navItems, secondaryNavItems, LOGO_PATH } from "../../lib/constants";

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-charcoal text-cream-beige/80">
      <div className="border-b border-white/10 px-5 py-5">
        <img
          src={LOGO_PATH}
          alt="Anugrah Ministries"
          className="h-14 w-full object-contain object-left"
        />
        <p className="mt-2 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-cream-beige/50">
          New Life · New Hope · New Beginnings
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-cream-beige/40">Main</p>
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-red text-white shadow-warm"
                      : "text-cream-beige/70 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-widest text-cream-beige/40">More</p>
        <ul className="space-y-1">
          {secondaryNavItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-brand-red text-white shadow-warm"
                      : "text-cream-beige/70 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-2xl border border-brand-gold/20 bg-brand-gold/10 p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">Demo Mode</p>
          <p className="mt-1 text-xs leading-relaxed text-cream-beige/60">
            Showing sample data. Connect MongoDB for live ministry records.
          </p>
        </div>
      </div>
    </aside>
  );
}
