import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { navItems, secondaryNavItems } from "../../lib/constants";
import { useAuth } from "../../lib/AuthContext";
import { useShell } from "../../lib/ShellContext";
import { api } from "../../lib/api";

export default function Sidebar() {
  const { can, user } = useAuth();
  const { sidebarOpen, closeSidebar, logoUrl, setLogoUrl } = useShell();

  useEffect(() => {
    api<{ logoUrl?: string }>("/settings/organization")
      .then((org) => {
        if (org.logoUrl) setLogoUrl(org.logoUrl);
      })
      .catch(() => undefined);
  }, [setLogoUrl]);

  const main = navItems.filter((item) => can(...item.roles));
  const more = secondaryNavItems.filter((item) => can(...item.roles));

  return (
    <>
      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-20 bg-charcoal/40 md:hidden print:hidden"
          aria-label="Close menu"
          onClick={closeSidebar}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-charcoal text-cream-beige/80 transition-transform print:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="border-b border-white/10 px-5 py-5">
          <img src={logoUrl} alt="Anugrah Ministries" className="h-14 w-full object-contain object-left" />
          <p className="mt-2 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-cream-beige/50">
            New Life · New Hope · New Beginnings
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-cream-beige/40">Main</p>
          <ul className="space-y-1">
            {main.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={to === "/"}
                  onClick={closeSidebar}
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

          {more.length > 0 && (
            <>
              <p className="mb-2 mt-6 px-3 text-[10px] font-bold uppercase tracking-widest text-cream-beige/40">More</p>
              <ul className="space-y-1">
                {more.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      onClick={closeSidebar}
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
            </>
          )}
        </nav>

        <div className="border-t border-white/10 p-4">
          {user?.role === "Partner" && (
            <p className="mb-2 px-2 text-center text-[10px] font-semibold uppercase tracking-widest text-brand-gold">
              {user.partnerName || "Partner portal"}
            </p>
          )}
          <p className="px-2 text-center text-[10px] leading-relaxed text-cream-beige/40">
            Grace · Impact · Care
          </p>
        </div>
      </aside>
    </>
  );
}
