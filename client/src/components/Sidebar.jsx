import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutGrid,
  Briefcase,
  Calendar,
  BarChart2,
  FileSearch,
  Settings,
  LogOut,
  Sun,
  Moon,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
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
  const { isDark, toggleTheme } = useTheme();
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
        className={`fixed top-0 left-0 bottom-0 w-60 flex flex-col z-50 transition-transform duration-200 ease-out lg:translate-x-0 border-r ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          backgroundColor: "var(--bg-sidebar)",
          borderColor: "var(--border)"
        }}
      >
        {/* Brand */}
        <div className="h-14 px-5 flex items-center justify-between shrink-0">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)"
              }}
            >
              <Briefcase size={14} strokeWidth={2.2} />
            </div>
            <span
              className="text-[15px] font-semibold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              JobTracker
            </span>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            className="lg:hidden p-1 rounded-md hover:bg-[var(--bg-hover)]"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close navigation"
          >
            <X size={16} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          <p
            className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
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
                  backgroundColor: isActive ? "var(--bg-surface)" : "transparent",
                  color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  boxShadow: isActive ? "var(--shadow-sm)" : "none",
                  border: isActive ? "1px solid var(--border)" : "1px solid transparent"
                })}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={16}
                      strokeWidth={isActive ? 2 : 1.75}
                      style={{ color: isActive ? "var(--accent)" : "var(--text-muted)" }}
                    />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-5">
            <p
              className="px-2.5 pb-1.5 text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Account
            </p>

            <NavLink
              to="/settings"
              onClick={onClose}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors"
              style={({ isActive }) => ({
                backgroundColor: isActive ? "var(--bg-surface)" : "transparent",
                color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                boxShadow: isActive ? "var(--shadow-sm)" : "none",
                border: isActive ? "1px solid var(--border)" : "1px solid transparent"
              })}
            >
              {({ isActive }) => (
                <>
                  <Settings
                    size={16}
                    strokeWidth={isActive ? 2 : 1.75}
                    style={{ color: isActive ? "var(--accent)" : "var(--text-muted)" }}
                  />
                  <span>Settings</span>
                </>
              )}
            </NavLink>
          </div>
        </nav>

        {/* Footer: theme + user */}
        <div className="p-3 border-t space-y-2 shrink-0" style={{ borderColor: "var(--border)" }}>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors hover:bg-[var(--bg-hover)]"
            style={{ color: "var(--text-secondary)" }}
          >
            <span className="flex items-center gap-2">
              {isDark ? <Moon size={14} /> : <Sun size={14} />}
              <span>{isDark ? "Dark appearance" : "Light appearance"}</span>
            </span>
            <span
              className="text-[11px] px-1.5 py-0.5 rounded border"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--bg-surface)",
                color: "var(--text-muted)"
              }}
            >
              {isDark ? "Dark" : "Light"}
            </span>
          </button>

          <div className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg">
            <div className="flex items-center gap-2.5 min-w-0">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover shrink-0 border"
                  style={{ borderColor: "var(--border)" }}
                />
              ) : (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 border"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border)",
                    color: "var(--text-primary)"
                  }}
                >
                  {getInitials(user?.name, "U")}
                </div>
              )}
              <div className="min-w-0">
                <p
                  className="text-[12px] font-medium truncate"
                  style={{ color: "var(--text-primary)" }}
                >
                  {user?.name || "Account"}
                </p>
                <p className="text-[11px] truncate" style={{ color: "var(--text-muted)" }}>
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              aria-label="Sign out"
              className="p-1.5 rounded-md transition-colors hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] shrink-0"
              style={{ color: "var(--text-muted)" }}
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
