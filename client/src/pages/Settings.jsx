import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";
import toast from "react-hot-toast";
import { Download, Sun, Moon, X } from "lucide-react";

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [jobTitle, setJobTitle] = useState(user?.jobTitle || "");
  const [location, setLocation] = useState(user?.location || "");
  const [weeklyGoal, setWeeklyGoal] = useState(user?.weeklyGoal || 5);
  const [savingProfile, setSavingProfile] = useState(false);

  const [settings, setSettings] = useState({
    followUpReminders: user?.settings?.followUpReminders ?? true,
    interviewAlerts: user?.settings?.interviewAlerts ?? true,
    weeklySummary: user?.settings?.weeklySummary ?? false
  });

  const [exporting, setExporting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [deleting, setDeleting] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    setSavingProfile(true);
    try {
      const res = await api.put("/users/profile", {
        name: name.trim(),
        jobTitle: jobTitle.trim(),
        location: location.trim(),
        weeklyGoal: Math.max(1, Math.min(100, Number(weeklyGoal) || 5))
      });
      updateUser(res.data);
      window.dispatchEvent(new CustomEvent("job-updated"));
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggle = async (key) => {
    const nextVal = !settings[key];
    setSettings((prev) => ({ ...prev, [key]: nextVal }));
    try {
      const res = await api.put("/users/settings", { settingKey: key, value: nextVal });
      if (user) {
        updateUser({ ...user, settings: res.data || { ...user.settings, [key]: nextVal } });
      }
    } catch {
      setSettings((prev) => ({ ...prev, [key]: !nextVal }));
      toast.error("Failed to update preference");
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const res = await api.get("/jobs", { params: { limit: "all" } });
      const jobs = res.data.data || [];
      if (jobs.length === 0) {
        toast.error("No applications to export");
        return;
      }

      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const headers = [
        "Title",
        "Company",
        "Stage",
        "Compensation",
        "Location",
        "Recruiter",
        "Recruiter Email",
        "Interview Date",
        "Interview Time",
        "Added",
        "Link",
        "Notes"
      ];
      const rows = [headers.join(",")];

      jobs.forEach((j) => {
        rows.push(
          [
            esc(j.title),
            esc(j.company),
            esc(j.status),
            esc(j.salary),
            esc(j.location),
            esc(j.recruiter?.name),
            esc(j.recruiter?.email),
            esc(j.interviewDate ? new Date(j.interviewDate).toISOString().slice(0, 10) : ""),
            esc(j.interviewTime),
            esc(j.createdAt || j.date ? new Date(j.createdAt || j.date).toISOString().slice(0, 10) : ""),
            esc(j.link),
            esc(j.notes)
          ].join(",")
        );
      });

      const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `jobtracker-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success(`Exported ${jobs.length} applications`);
    } catch {
      toast.error("Failed to export CSV");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteInput !== "DELETE") return;
    setDeleting(true);
    try {
      await api.delete("/auth/account");
      toast.success("Account deleted");
      logout({ silent: true });
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to delete account");
      setDeleting(false);
    }
  };

  const notificationItems = [
    {
      key: "interviewAlerts",
      title: "Interview reminders",
      description: "Flag upcoming interviews and assessment deadlines inside your workspace."
    },
    {
      key: "followUpReminders",
      title: "Follow-up nudges",
      description: "Remind you when an applied role has gone quiet for over 7 days."
    },
    {
      key: "weeklySummary",
      title: "Weekly digest",
      description: "Keep a summary of your weekly pace against your application goal."
    }
  ];

  return (
    <div className="max-w-3xl space-y-8 pb-14">
      <div>
        <h2
          className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
          style={{ color: "var(--text-primary)" }}
        >
          Settings
        </h2>
        <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
          Manage your profile, appearance, notifications, and data.
        </p>
      </div>

      {/* Profile */}
      <section className="jt-card overflow-hidden">
        <div className="px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
            Profile
          </h3>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            Used to personalize your workspace and weekly target.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="set-name" className="jt-label">
                Full name
              </label>
              <input
                id="set-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="jt-input"
              />
            </div>
            <div>
              <label htmlFor="set-email" className="jt-label">
                Email
              </label>
              <input
                id="set-email"
                type="email"
                disabled
                value={user?.email || ""}
                className="jt-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="set-role" className="jt-label">
                Target role
              </label>
              <input
                id="set-role"
                type="text"
                placeholder="Software Engineer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="jt-input"
              />
            </div>
            <div>
              <label htmlFor="set-loc" className="jt-label">
                Location
              </label>
              <input
                id="set-loc"
                type="text"
                placeholder="Remote / NYC"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="jt-input"
              />
            </div>
            <div>
              <label htmlFor="set-goal" className="jt-label">
                Weekly goal (apps)
              </label>
              <input
                id="set-goal"
                type="number"
                min={1}
                max={100}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(e.target.value)}
                className="jt-input tabular-nums"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={savingProfile} className="jt-btn-primary">
              {savingProfile ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Appearance */}
      <section className="jt-card overflow-hidden">
        <div className="px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
            Appearance
          </h3>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            Choose how JobTracker looks on this device.
          </p>
        </div>

        <div className="p-6 grid grid-cols-2 gap-3 max-w-md">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className="flex items-center gap-3 p-3.5 rounded-lg border text-left transition-colors"
            style={{
              borderColor: theme === "light" ? "var(--accent)" : "var(--border)",
              backgroundColor: theme === "light" ? "var(--accent-soft)" : "var(--bg-surface)"
            }}
          >
            <Sun size={16} style={{ color: theme === "light" ? "var(--accent)" : "var(--text-muted)" }} />
            <div>
              <p className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
                Light
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Warm paper
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme("dark")}
            className="flex items-center gap-3 p-3.5 rounded-lg border text-left transition-colors"
            style={{
              borderColor: theme === "dark" ? "var(--accent)" : "var(--border)",
              backgroundColor: theme === "dark" ? "var(--accent-soft)" : "var(--bg-surface)"
            }}
          >
            <Moon size={16} style={{ color: theme === "dark" ? "var(--accent)" : "var(--text-muted)" }} />
            <div>
              <p className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
                Dark
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                Warm graphite
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Notifications */}
      <section className="jt-card overflow-hidden">
        <div className="px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
            Preferences
          </h3>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {notificationItems.map((item) => {
            const on = Boolean(settings[item.key]);
            return (
              <div
                key={item.key}
                className="px-6 py-4 flex items-center justify-between gap-4"
                style={{ borderColor: "var(--border)" }}
              >
                <div>
                  <p className="text-[13px] font-medium" style={{ color: "var(--text-primary)" }}>
                    {item.title}
                  </p>
                  <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {item.description}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={item.title}
                  onClick={() => handleToggle(item.key)}
                  className="w-10 h-5 rounded-full p-0.5 transition-colors shrink-0"
                  style={{
                    backgroundColor: on ? "var(--accent)" : "var(--border-strong)"
                  }}
                >
                  <span
                    className={`block w-4 h-4 rounded-full bg-white transition-transform ${
                      on ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Data export */}
      <section className="jt-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
            Export applications
          </h3>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            Download a CSV copy of every logged role, contact, interview date, and note.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={exporting}
          className="jt-btn-secondary self-start sm:self-auto shrink-0"
        >
          <Download size={14} />
          <span>{exporting ? "Exporting…" : "Download CSV"}</span>
        </button>
      </section>

      {/* Danger zone */}
      <section
        className="jt-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ borderColor: "var(--danger-border)" }}
      >
        <div>
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--danger)" }}>
            Delete account
          </h3>
          <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
            Permanently remove your profile and all tracked applications. This can&apos;t be undone.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="jt-btn-danger self-start sm:self-auto shrink-0"
        >
          Delete account
        </button>
      </section>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--bg-overlay)", backdropFilter: "blur(3px)" }}
          onClick={() => {
            if (!deleting) {
              setShowDeleteConfirm(false);
              setDeleteInput("");
            }
          }}
        >
          <div
            className="jt-card w-full max-w-sm p-6 animate-modal"
            style={{ boxShadow: "var(--shadow-lg)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h4 className="text-[15px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Delete your account?
              </h4>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteInput("");
                }}
                disabled={deleting}
                className="p-1 rounded hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              Type <strong className="font-mono-num">DELETE</strong> to confirm permanent removal of your account and applications.
            </p>
            <input
              type="text"
              placeholder="DELETE"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              className="jt-input mt-3 font-mono-num"
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteInput("");
                }}
                disabled={deleting}
                className="jt-btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleteInput !== "DELETE" || deleting}
                className="jt-btn-danger"
              >
                {deleting ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
