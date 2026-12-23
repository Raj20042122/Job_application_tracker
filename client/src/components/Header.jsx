import { useEffect, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const PAGE_TITLES = {
  "/": "Overview",
  "/applications": "Applications",
  "/calendar": "Calendar",
  "/analytics": "Analytics",
  "/analyzer": "Resume check",
  "/settings": "Settings"
};

const Header = ({ onOpenSidebar, onOpenAddJob }) => {
  const location = useLocation();
  const { user } = useAuth();
  const [thisWeek, setThisWeek] = useState(null);

  useEffect(() => {
    let active = true;
    const loadWeeklyCount = () => {
      api
        .get("/jobs/stats")
        .then((res) => {
          if (active) setThisWeek(res.data?.thisWeekCount ?? 0);
        })
        .catch(() => {});
    };

    loadWeeklyCount();
    window.addEventListener("job-updated", loadWeeklyCount);
    return () => {
      active = false;
      window.removeEventListener("job-updated", loadWeeklyCount);
    };
  }, []);

  const title = PAGE_TITLES[location.pathname] || "Workspace";
  const goal = user?.weeklyGoal || 5;
  const pct = thisWeek === null ? 0 : Math.min(100, Math.round((thisWeek / Math.max(1, goal)) * 100));

  return (
    <header
      className="h-14 px-4 sm:px-6 lg:px-8 border-b sticky top-0 z-30 flex items-center justify-between"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-canvas) 88%, transparent)",
        backdropFilter: "blur(8px)",
        borderColor: "var(--border)"
      }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="lg:hidden p-1.5 -ml-1.5 rounded-lg hover:bg-[var(--bg-hover)]"
          style={{ color: "var(--text-secondary)" }}
          aria-label="Open navigation"
        >
          <Menu size={19} />
        </button>

        <h1
          className="text-[14px] font-semibold truncate"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {thisWeek !== null && (
          <div className="hidden sm:flex items-center gap-2.5">
            <span className="text-[12px] tabular-nums" style={{ color: "var(--text-secondary)" }}>
              Weekly goal{" "}
              <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                {thisWeek}/{goal}
              </span>
            </span>
            <div
              className="w-16 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: "var(--bg-hover)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: "var(--accent)"
                }}
              />
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpenAddJob()}
          className="jt-btn-primary py-1.5 px-3"
        >
          <Plus size={15} strokeWidth={2} />
          <span className="hidden sm:inline">Add application</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
