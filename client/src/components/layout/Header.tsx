import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Bell, ChevronDown, Menu, Search } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { pageTitles, pageDescriptions } from "../../lib/constants";
import Button from "../ui/Button";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/AuthContext";
import { useShell } from "../../lib/ShellContext";

interface SearchHit {
  type: string;
  id: string;
  title: string;
  subtitle: string;
  href: string;
}

interface Notice {
  id: string;
  text: string;
  href: string;
  tone: string;
}

export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout, can } = useAuth();
  const { toggleSidebar } = useShell();
  const title = pageTitles[pathname] || "Impact Overview";
  const description = pageDescriptions[pathname];
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [showNotices, setShowNotices] = useState(false);
  const [showHits, setShowHits] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<{ items: Notice[] }>("/dashboard/notifications")
      .then((d) => setNotices(d.items || []))
      .catch(() => setNotices([]));
  }, [pathname]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setHits([]);
      return;
    }
    const t = setTimeout(() => {
      api<{ results: SearchHit[] }>(`/dashboard/search?q=${encodeURIComponent(query.trim())}`)
        .then((d) => {
          setHits(d.results || []);
          setShowHits(true);
        })
        .catch(() => setHits([]));
    }, 200);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      const target = e.target as Node;
      const inSearch =
        (searchRef.current && searchRef.current.contains(target)) ||
        (mobileSearchRef.current && mobileSearchRef.current.contains(target));
      if (!inSearch) setShowHits(false);
      if (bellRef.current && !bellRef.current.contains(target)) setShowNotices(false);
      if (accountRef.current && !accountRef.current.contains(target)) setShowAccount(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const noticeCount = useMemo(() => notices.length, [notices]);

  async function changePassword(event: FormEvent) {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (newPassword.length < 8) {
      setPasswordError("Use at least 8 characters.");
      return;
    }
    try {
      await api("/auth/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      setPasswordMessage("Password updated.");
    } catch (err) {
      setPasswordError((err as Error).message);
    }
  }

  const searchBox = (
    <>
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brown-muted/60" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => query.trim().length >= 2 && setShowHits(true)}
        placeholder="Search records you can open…"
        className="w-full rounded-full border border-border-beige/60 bg-cream py-2.5 pl-11 pr-4 text-sm text-charcoal outline-none transition placeholder:text-brown-muted/50 focus:border-brand-orange focus:ring-2 focus:ring-brand-gold/20"
      />
      {showHits && query.trim().length >= 2 && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-border-beige/60 bg-cream-soft py-2 shadow-warm-lg">
          {hits.length === 0 && <p className="px-4 py-3 text-sm text-brown-muted">No matching records.</p>}
          {hits.map((hit) => (
            <button
              key={`${hit.type}-${hit.id}`}
              type="button"
              className="block w-full px-4 py-2 text-left hover:bg-cream-hover"
              onClick={() => {
                navigate(hit.href);
                setQuery("");
                setShowHits(false);
              }}
            >
              <p className="text-sm font-medium text-charcoal">{hit.title}</p>
              <p className="text-xs text-brown-muted">
                {hit.type} · {hit.subtitle}
              </p>
            </button>
          ))}
        </div>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-border-beige/50 bg-cream-soft/90 backdrop-blur-md print:hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-5 md:px-8">
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            className="mt-1 rounded-full p-2 text-brown-muted hover:bg-cream-beige md:hidden"
            onClick={toggleSidebar}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-brown-muted">
              Anugrah Ministries
            </p>
            <h1 className="text-xl font-bold tracking-tight text-charcoal md:text-2xl">{title}</h1>
            {description && (
              <p className="mt-0.5 hidden max-w-xl text-sm text-brown-muted sm:block">{description}</p>
            )}
          </div>
        </div>

        <div className="relative mx-4 hidden max-w-sm flex-1 lg:block" ref={searchRef}>
          {searchBox}
        </div>

        <div className="flex items-center gap-3">
          {pathname === "/" && can("Super Admin", "Admin Staff", "Programs Staff", "Finance Staff") && (
            <Link to="/reports" className="hidden sm:block">
              <Button variant="primary">Generate Report</Button>
            </Link>
          )}
          <div className="relative" ref={bellRef}>
            <button
              type="button"
              className="relative rounded-full p-2.5 text-brown-muted transition hover:bg-cream-beige"
              onClick={() => setShowNotices((v) => !v)}
            >
              <Bell className="h-5 w-5" strokeWidth={1.75} />
              {noticeCount > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-red px-1 text-[9px] font-bold text-white">
                  {noticeCount > 9 ? "9+" : noticeCount}
                </span>
              )}
            </button>
            {showNotices && (
              <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-2xl border border-border-beige/60 bg-cream-soft py-2 shadow-warm-lg">
                <p className="px-4 py-2 text-xs font-bold uppercase tracking-widest text-brown-muted">
                  Needs attention
                </p>
                {notices.length === 0 && (
                  <p className="px-4 py-3 text-sm text-brown-muted">Nothing pending.</p>
                )}
                {notices.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className="block w-full px-4 py-2 text-left text-sm hover:bg-cream-hover"
                    onClick={() => {
                      navigate(n.href);
                      setShowNotices(false);
                    }}
                  >
                    {n.text}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative" ref={accountRef}>
            <button
              type="button"
              className="flex items-center gap-3 rounded-full border border-border-beige/50 bg-cream-soft py-1.5 pl-1.5 pr-3 transition hover:shadow-warm"
              onClick={() => setShowAccount((v) => !v)}
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-red to-brand-orange text-xs font-bold text-white">
                {user?.initials || "AM"}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold text-charcoal">{user?.name || "Signed in"}</p>
                <p className="text-[10px] font-medium uppercase tracking-wider text-brown-muted">{user?.role}</p>
              </div>
              <ChevronDown className="h-4 w-4 text-brown-muted" />
            </button>
            {showAccount && (
              <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-2xl border border-border-beige/60 bg-cream-soft py-2 shadow-warm-lg">
                <p className="px-4 py-2 text-xs text-brown-muted">{user?.email}</p>
                {can("Super Admin") && (
                  <Link
                    to="/users"
                    className="block px-4 py-2 text-sm hover:bg-cream-hover"
                    onClick={() => setShowAccount(false)}
                  >
                    Team & access
                  </Link>
                )}
                {can("Super Admin") && (
                  <Link
                    to="/settings"
                    className="block px-4 py-2 text-sm hover:bg-cream-hover"
                    onClick={() => setShowAccount(false)}
                  >
                    Settings
                  </Link>
                )}
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left text-sm hover:bg-cream-hover"
                  onClick={() => {
                    setShowPassword((open) => !open);
                    setPasswordError(null);
                    setPasswordMessage(null);
                  }}
                >
                  Change password
                </button>
                {showPassword && (
                  <form className="space-y-2 px-4 py-2" onSubmit={(event) => void changePassword(event)}>
                    <input
                      className="input-field"
                      type="password"
                      autoComplete="current-password"
                      placeholder="Current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <input
                      className="input-field"
                      type="password"
                      autoComplete="new-password"
                      placeholder="New password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    {passwordError && <p className="text-xs text-brand-red">{passwordError}</p>}
                    {passwordMessage && <p className="text-xs text-emerald-700">{passwordMessage}</p>}
                    <button type="submit" className="btn-primary !px-3 !py-1.5 text-xs">
                      Save password
                    </button>
                  </form>
                )}
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left text-sm text-brand-red hover:bg-cream-hover"
                  onClick={() => void logout().then(() => navigate("/login"))}
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="relative px-4 pb-4 lg:hidden" ref={mobileSearchRef}>
        {searchBox}
      </div>
    </header>
  );
}
