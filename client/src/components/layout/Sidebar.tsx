import { NavLink } from "react-router-dom";
import { Leaf, Pencil } from "lucide-react";
import { navItems } from "../lib/constants";

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-navy text-slate-300">
      <div className="flex items-center gap-2.5 border-b border-white/10 px-5 py-5">
        <Leaf className="h-7 w-7 text-gold" strokeWidth={1.5} />
        <div>
          <p className="text-sm font-semibold leading-tight text-white">Anugrah</p>
          <p className="text-[10px] font-medium uppercase tracking-widest text-slate-400">Impact System</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Main</p>
        <ul className="space-y-0.5">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                    isActive
                      ? "border border-blue-500/40 bg-white/5 text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Demo Mode</p>
          <p className="mt-1 text-xs text-slate-400">Data is mock. Connect MongoDB for persistence.</p>
        </div>
      </div>

      <button className="absolute bottom-20 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg hover:bg-emerald-600">
        <Pencil className="h-4 w-4" />
      </button>
    </aside>
  );
}
