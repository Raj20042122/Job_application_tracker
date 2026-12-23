import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Briefcase,
  Calendar,
  BarChart2,
  FileSearch,
  Settings,
  LogOut,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getInitials } from "../utils/jobMeta";

const NAV_ITEMS = [
  { name: "Overview", path: "/", icon: LayoutGrid, end: true },
  { name: "Applications", path: "/applications", icon: Briefcase },
  { name: "Calendar", path: "/calendar", icon: Calendar },
  { name: "Analytics", path: "/analytics", icon: BarChart2 },
  { name: "Resume check", path: "/analyzer", icon: FileSearch }
];

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 lg:hidden"
          style={{ backgroundColor: "var(--bg-overlay)", backdropFilter: "blur(2px)" }}
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 w-60 flex flex-col z-50 transition-transform duration-200 ease-out lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ backgroundColor: "var(--bg-sidebar)" }}
      >
        {/* Brand */}
        <div
          className="h-14 px-5 flex items-center justify-between shrink-0 border-b"
          style={{ borderColor: "var(--sidebar-border)" }}
        >
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: "#1E5EFF", color: "#FFFFFF" }}
            >
              <Briefcase size={14} strokeWidth={2.2} />
            </div>
            <span className="font-display text-[16px] font-bold text-white tracking-tight">
              JobTracker
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p
            className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--sidebar-text-muted)" }}
          >
            Workspace
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? "var(--bg-sidebar-active)" : "transparent",
                  color: isActive ? "#FFFFFF" : "var(--sidebar-text)"
                })}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      strokeWidth={isActive ? 2.1 : 1.75}
                      style={{ color: isActive ? "#60A5FA" : "var(--sidebar-text-muted)" }}
                    />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-6">
            <p
              className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--sidebar-text-muted)" }}
            >
              Account
            </p>

            <NavLink
              to="/settings"
              onClick={onClose}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? "var(--bg-sidebar-active)" : "transparent",
                color: isActive ? "#FFFFFF" : "var(--sidebar-text)"
              })}
            >
              {({ isActive }) => (
                <>
                  <Settings
                    size={16}
                    strokeWidth={isActive ? 2.1 : 1.75}
                    style={{ color: isActive ? "#60A5FA" : "var(--sidebar-text-muted)" }}
                  />
                  <span>Settings</span>
                </>
              )}
            </NavLink>
          </div>
        </nav>

        {/* User Profile Footer */}
        <div
          className="p-3 border-t shrink-0"
          style={{ borderColor: "var(--sidebar-border)" }}
        >
          <div className="flex items-center justify-between gap-2 px-2 py-2 rounded-lg hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/15"
                />
              ) : (
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0"
                  style={{
                    backgroundColor: "rgba(30, 94, 255, 0.22)",
                    color: "#93C5FD",
                    border: "1px solid rgba(96, 165, 250, 0.35)"
                  }}
                >
                  {getInitials(user?.name, "U")}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-white truncate">
                  {user?.name || "Account"}
                </p>
                <p className="text-[11px] truncate" style={{ color: "var(--sidebar-text-muted)" }}>
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
