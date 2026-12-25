import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bookmark,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavbarProps {
  onOpenGenerator: () => void;
}

export default function Navbar({ onOpenGenerator }: NavbarProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { path: "/", label: "Explore" },
    { path: "/roadmap", label: "Roadmap" },
    { path: "/resources", label: "Resources" },
    {
      path: user?.role === "ADMIN" ? "/admin" : "/dashboard",
      label: user?.role === "ADMIN" ? "Admin" : "Dashboard",
    },
  ];

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/login", {
      replace: true,
      state: { message: "You have been logged out." },
    });
  };

  const getInitials = (name?: string) => {
    if (!name) return "U";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const isActivePath = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          aria-label="SkillCircle home"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <circle cx="12" cy="12" r="9.5" stroke="#1D4ED8" strokeWidth="2.2" />
            <path
              d="M12 6.5A5.5 5.5 0 1 1 6.5 12"
              stroke="#1E3A8A"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12" r="2" fill="#2563EB" />
          </svg>
          <span>SkillCircle</span>
        </Link>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = isActivePath(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? "text-[#1D4ED8]"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[21px] h-[2px] bg-[#1D4ED8]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Sign In button (unauthenticated) OR Profile menu (authenticated) */}
        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated && user ? (
            <div ref={profileRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(user.fullName)}
                </span>
                <span className="text-sm font-medium text-slate-800 max-w-[140px] truncate">
                  {user.fullName}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden py-1.5 z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {user.email}
                    </p>
                    <p className="text-xs font-medium text-[#1D4ED8] mt-1">
                      {user.role === "ADMIN" ? "Administrator" : "Student"}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      role="menuitem"
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8] transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Student Dashboard</span>
                    </Link>

                    {user.role === "ADMIN" && (
                      <Link
                        role="menuitem"
                        to="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8] transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <Link
                      role="menuitem"
                      to="/saved"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8] transition-colors"
                    >
                      <Bookmark className="w-4 h-4" />
                      <span>Saved Library</span>
                    </Link>

                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onOpenGenerator();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New Roadmap</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-slate-100">
                    <button
                      role="menuitem"
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-2">
          {navItems.map((item) => {
            const active = isActivePath(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            to="/saved"
            className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActivePath("/saved")
                ? "bg-[#EFF6FF] text-[#1D4ED8]"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            Saved Library
          </Link>

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {isAuthenticated && user ? (
              <>
                <div className="px-3 py-1.5">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user.fullName}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {user.email} · {user.role === "ADMIN" ? "Admin" : "Student"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenGenerator();
                  }}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  New Roadmap
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                >
                  Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  className="py-2.5 px-4 text-center text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="py-2.5 px-4 text-center text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
