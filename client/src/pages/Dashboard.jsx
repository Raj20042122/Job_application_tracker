import { useState, useEffect, useCallback } from "react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  ArrowRight,
  Search,
  Plus,
  Calendar,
  Pencil,
  Trash2,
  ExternalLink
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import toast from "react-hot-toast";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";
import AddEditJobModal from "../components/AddEditJobModal";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  STATUSES,
  getStatusMeta,
  getStatusColors,
  getInitials,
  getDaysUntil,
  formatRelativeDay,
  formatShortDate,
  getCompanyMonogramStyle,
  safeUrl
} from "../utils/jobMeta";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

const Dashboard = () => {
  const { onOpenAddJob } = useOutletContext() || {};
  const { user } = useAuth();
  const { isDark } = useTheme();
  const statusColors = getStatusColors(isDark);

  const [stats, setStats] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(false);

  // Server-backed search & status filter
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Modals
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToEdit, setJobToEdit] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      const [statsRes, interviewsRes] = await Promise.all([
        api.get("/jobs/stats"),
        api.get("/interviews", { params: { upcoming: "true" } })
      ]);
      setStats(statsRes.data);
      setUpcomingInterviews(interviewsRes.data || []);
    } catch {
      toast.error("Couldn't load dashboard summary");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecentJobs = useCallback(async () => {
    try {
      setJobsLoading(true);
      const res = await api.get("/jobs", {
        params: {
          page: 1,
          limit: 8,
          sort: "-createdAt",
          search: search.trim() || undefined,
          status: filterStatus === "All" ? undefined : filterStatus
        }
      });
      setRecentJobs(res.data.data || []);
    } catch {
      toast.error("Couldn't load applications");
    } finally {
      setJobsLoading(false);
    }
  }, [search, filterStatus]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/jobs/stats"),
      api.get("/interviews", { params: { upcoming: "true" } })
    ])
      .then(([statsRes, interviewsRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setUpcomingInterviews(interviewsRes.data || []);
      })
      .catch(() => {
        if (active) toast.error("Couldn't load dashboard summary");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchRecentJobs, 180);
    return () => clearTimeout(timer);
  }, [fetchRecentJobs]);

  useEffect(() => {
    const handleRefresh = () => {
      fetchOverview();
      fetchRecentJobs();
    };
    window.addEventListener("job-updated", handleRefresh);
    return () => window.removeEventListener("job-updated", handleRefresh);
  }, [fetchOverview, fetchRecentJobs]);

  const notifyUpdated = () => {
    window.dispatchEvent(new CustomEvent("job-updated"));
  };

  const handleUpdateStatus = async (jobId, newStatus) => {
    try {
      await api.put(`/jobs/${jobId}`, { status: newStatus });
      toast.success(`Moved to ${getStatusMeta(newStatus).label}`);
      if (selectedJob?._id === jobId) {
        setSelectedJob((prev) => ({ ...prev, status: newStatus }));
      }
      notifyUpdated();
    } catch {
      toast.error("Failed to update stage");
    }
  };

  const handleSaveNotes = async (jobId, notes) => {
    try {
      const res = await api.put(`/jobs/${jobId}`, { notes });
      toast.success("Notes saved");
      if (res.data?.data && selectedJob?._id === jobId) {
        setSelectedJob(res.data.data);
      }
      notifyUpdated();
    } catch {
      toast.error("Failed to save notes");
      throw new Error("save failed");
    }
  };

  const handleSaveJob = async (jobData, jobId) => {
    try {
      if (jobId) {
        await api.put(`/jobs/${jobId}`, jobData);
        toast.success("Application updated");
      } else {
        await api.post("/jobs", jobData);
        toast.success("Application added");
      }
      setJobToEdit(null);
      notifyUpdated();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to save application");
      throw err;
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${deleteTargetId}`);
      toast.success("Application deleted");
      if (selectedJob?._id === deleteTargetId) setSelectedJob(null);
      setDeleteTargetId(null);
      notifyUpdated();
    } catch {
      toast.error("Failed to delete application");
    } finally {
      setDeleting(false);
    }
  };

  const firstName = user?.name?.split(" ")[0] || "";
  const total = stats?.total || 0;
  const inPipeline = (stats?.OA || 0) + (stats?.Interview || 0);
  const offers = stats?.Offer || 0;
  const responseRate = stats?.responseRate || 0;
  const weeklyDelta = stats?.weeklyDeltaPercent;
  const timelineData = stats?.timeline || [];
  const accentColor = isDark ? "#52B19F" : "#1B6B5C";

  return (
    <div className="space-y-8 pb-10">
      {/* Editorial Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
            style={{ color: "var(--text-primary)" }}
          >
            {getGreeting()}
            {firstName ? `, ${firstName}` : ""}
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
            Here&apos;s where your search stands right now.
          </p>
        </div>

        <Link
          to="/applications"
          className="jt-btn-secondary self-start sm:self-auto"
        >
          <span>Open board</span>
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* KPI Strip — unified hairline card instead of 4 glowing boxes */}
      <div
        className="jt-card grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x overflow-hidden"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="p-5 sm:p-6 border-r lg:border-r-0" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Total applications
          </p>
          <p className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
            {loading ? "—" : total}
          </p>
          <p className="mt-2 text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            {weeklyDelta !== undefined ? (
              <>
                <span
                  className="font-medium"
                  style={{ color: weeklyDelta >= 0 ? "var(--status-offer)" : "var(--status-rejected)" }}
                >
                  {weeklyDelta >= 0 ? `+${weeklyDelta}%` : `${weeklyDelta}%`}
                </span>{" "}
                vs last 7 days
              </>
            ) : (
              "Across all stages"
            )}
          </p>
        </div>

        <div className="p-5 sm:p-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Active pipeline
          </p>
          <p className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
            {loading ? "—" : inPipeline}
          </p>
          <p className="mt-2 text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            {stats?.Interview || 0} interview · {stats?.OA || 0} assessment
          </p>
        </div>

        <div className="p-5 sm:p-6 border-r lg:border-r-0" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Response rate
          </p>
          <p className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
            {loading ? "—" : `${responseRate}%`}
          </p>
          <p className="mt-2 text-[12px]" style={{ color: "var(--text-muted)" }}>
            Heard back after applying
          </p>
        </div>

        <div className="p-5 sm:p-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Offers
          </p>
          <p
            className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none"
            style={{ color: offers > 0 ? "var(--status-offer)" : "var(--text-primary)" }}
          >
            {loading ? "—" : offers}
          </p>
          <p className="mt-2 text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            {stats?.offerRate || 0}% conversion rate
          </p>
        </div>
      </div>

      {/* Pipeline Stage Breakdown Bar */}
      <div className="jt-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
            Stage breakdown
          </h3>
          <span className="text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            {Math.max(0, total - (stats?.Rejected || 0))} open
          </span>
        </div>

        <div
          className="h-2.5 w-full rounded-full overflow-hidden flex gap-[2px]"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        >
          {total > 0 &&
            STATUSES.map((s) => {
              const count = stats?.statusCounts?.[s.id] || 0;
              if (count === 0) return null;
              const pct = (count / total) * 100;
              return (
                <div
                  key={s.id}
                  style={{ width: `${pct}%`, backgroundColor: statusColors[s.id] }}
                  className="h-full first:rounded-l-full last:rounded-r-full transition-all duration-500"
                  title={`${s.label}: ${count} (${Math.round(pct)}%)`}
                />
              );
            })}
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {STATUSES.map((s) => {
            const count = stats?.statusCounts?.[s.id] || 0;
            const active = filterStatus === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilterStatus(active ? "All" : s.id)}
                className="flex items-center justify-between px-2.5 py-2 rounded-lg border text-left transition-colors"
                style={{
                  borderColor: active ? "var(--border-strong)" : "transparent",
                  backgroundColor: active ? "var(--bg-subtle)" : "transparent"
                }}
              >
                <span className="flex items-center gap-2 text-[12px]" style={{ color: "var(--text-secondary)" }}>
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: statusColors[s.id] }}
                  />
                  <span>{s.short}</span>
                </span>
                <span className="text-[13px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Recent Applications (8) + Right Sidebar Widgets (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Applications */}
        <div className="lg:col-span-8 jt-card overflow-hidden">
          <div
            className="px-5 py-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: "var(--border)" }}
          >
            <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
              Recent applications
            </h3>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:flex-initial">
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  placeholder="Search…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="jt-input py-1.5 pl-8 pr-3 w-full sm:w-44"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="jt-input py-1.5 px-2.5 w-32 cursor-pointer"
                aria-label="Filter by stage"
              >
                <option value="All">All stages</option>
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            {jobsLoading && recentJobs.length === 0 ? (
              <div className="py-16 text-center text-[13px]" style={{ color: "var(--text-muted)" }}>
                Loading applications…
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="py-16 px-6 text-center">
                <p className="text-[14px] font-medium" style={{ color: "var(--text-primary)" }}>
                  {search || filterStatus !== "All"
                    ? "No matching applications"
                    : "No applications yet"}
                </p>
                <p className="mt-1 text-[13px] max-w-xs mx-auto" style={{ color: "var(--text-muted)" }}>
                  {search || filterStatus !== "All"
                    ? "Try clearing your search or choosing another stage."
                    : "Add your first role to start tracking progress and interviews."}
                </p>
                {search || filterStatus !== "All" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilterStatus("All");
                    }}
                    className="jt-btn-secondary mt-4"
                  >
                    Clear filters
                  </button>
                ) : (
                  <button type="button" onClick={() => onOpenAddJob?.()} className="jt-btn-primary mt-4">
                    <Plus size={14} />
                    <span>Add application</span>
                  </button>
                )}
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr
                    className="border-b text-[11px] font-medium uppercase tracking-wider"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--text-muted)",
                      backgroundColor: "var(--bg-subtle)"
                    }}
                  >
                    <th className="px-5 py-2.5">Role</th>
                    <th className="px-4 py-2.5">Stage</th>
                    <th className="px-4 py-2.5 hidden md:table-cell">Details</th>
                    <th className="px-4 py-2.5 hidden sm:table-cell">Added</th>
                    <th className="px-4 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {recentJobs.map((job) => {
                    const monogram = getCompanyMonogramStyle(job.company, isDark);
                    const meta = getStatusMeta(job.status);
                    const jobUrl = safeUrl(job.link);
                    return (
                      <tr
                        key={job._id}
                        onClick={() => setSelectedJob(job)}
                        className="cursor-pointer transition-colors hover:bg-[var(--bg-subtle)] group"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-8 h-8 rounded-md flex items-center justify-center text-[11px] font-semibold shrink-0"
                              style={{ backgroundColor: monogram.bg, color: monogram.fg }}
                            >
                              {getInitials(job.company)}
                            </div>
                            <div className="min-w-0">
                              <p
                                className="text-[13px] font-medium truncate"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {job.title}
                              </p>
                              <p className="text-[12px] truncate" style={{ color: "var(--text-muted)" }}>
                                {job.company}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={job.status}
                            onChange={(e) => handleUpdateStatus(job._id, e.target.value)}
                            className={`jt-badge ${meta.badgeClass} cursor-pointer outline-none pr-1.5`}
                            aria-label={`Stage for ${job.title}`}
                          >
                            {STATUSES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-4 py-3.5 hidden md:table-cell text-[12px]" style={{ color: "var(--text-secondary)" }}>
                          <span className="truncate block max-w-[180px]">
                            {[job.salary, job.location].filter(Boolean).join(" · ") || "—"}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 hidden sm:table-cell text-[12px] tabular-nums whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                          {formatShortDate(job.createdAt || job.date)}
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="inline-flex items-center gap-0.5 opacity-80 group-hover:opacity-100">
                            {jobUrl && (
                              <a
                                href={jobUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-md hover:bg-[var(--bg-hover)]"
                                style={{ color: "var(--text-muted)" }}
                                title="Open posting"
                                aria-label="Open posting"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => setJobToEdit(job)}
                              className="p-1.5 rounded-md hover:bg-[var(--bg-hover)]"
                              style={{ color: "var(--text-muted)" }}
                              title="Edit"
                              aria-label="Edit"
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTargetId(job._id)}
                              className="p-1.5 rounded-md hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                              style={{ color: "var(--text-muted)" }}
                              title="Delete"
                              aria-label="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {total > 8 && (
            <div
              className="px-5 py-3 border-t flex items-center justify-between text-[12px]"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}
            >
              <span className="tabular-nums" style={{ color: "var(--text-muted)" }}>
                Showing {recentJobs.length} of {total}
              </span>
              <Link to="/applications" className="font-medium hover:underline" style={{ color: "var(--accent)" }}>
                View all applications
              </Link>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-6">
          {/* Upcoming interviews */}
          <div className="jt-card overflow-hidden">
            <div
              className="px-5 py-4 border-b flex items-center justify-between"
              style={{ borderColor: "var(--border)" }}
            >
              <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Upcoming interviews
              </h3>
              <Link to="/calendar" className="text-[12px] font-medium hover:underline" style={{ color: "var(--accent)" }}>
                Calendar
              </Link>
            </div>

            {upcomingInterviews.length === 0 ? (
              <div className="p-6 text-center">
                <Calendar size={20} className="mx-auto mb-2" style={{ color: "var(--text-muted)" }} />
                <p className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
                  No interviews scheduled
                </p>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Add an interview date when editing any application.
                </p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {upcomingInterviews.slice(0, 4).map((item) => {
                  const days = getDaysUntil(item.interviewDate);
                  const isSoon = days !== null && days <= 1;
                  return (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => setSelectedJob(item)}
                      className="w-full text-left px-5 py-3.5 transition-colors hover:bg-[var(--bg-subtle)] block"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                            {item.company}
                          </p>
                          <p className="text-[12px] truncate" style={{ color: "var(--text-secondary)" }}>
                            {item.title}
                          </p>
                        </div>
                        <span
                          className={`jt-badge shrink-0 ${isSoon ? "badge-interview" : "badge-wishlist"}`}
                        >
                          {formatRelativeDay(days)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                        {formatShortDate(item.interviewDate)}
                        {item.interviewTime ? ` · ${item.interviewTime}` : ""}
                        {item.interviewType ? ` · ${item.interviewType}` : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 6-month velocity spark area */}
          <div className="jt-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                6-month activity
              </h3>
              <Link to="/analytics" className="text-[12px] font-medium hover:underline" style={{ color: "var(--accent)" }}>
                Details
              </Link>
            </div>

            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashActivityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={accentColor} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-surface)",
                      borderColor: "var(--border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "var(--text-primary)",
                      boxShadow: "var(--shadow-md)"
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="applications"
                    name="Applications"
                    stroke={accentColor}
                    strokeWidth={2}
                    fill="url(#dashActivityFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Details Drawer */}
      <ApplicationDetailsModal
        key={selectedJob?._id || "closed"}
        isOpen={Boolean(selectedJob)}
        onClose={() => setSelectedJob(null)}
        job={selectedJob}
        onUpdateStatus={handleUpdateStatus}
        onSaveNotes={handleSaveNotes}
        onEdit={(job) => {
          setSelectedJob(null);
          setJobToEdit(job);
        }}
        onDelete={(id) => setDeleteTargetId(id)}
      />

      {/* Edit Modal */}
      <AddEditJobModal
        key={`dash-edit-${jobToEdit?._id || "closed"}`}
        isOpen={Boolean(jobToEdit)}
        onClose={() => setJobToEdit(null)}
        initialData={jobToEdit}
        onSave={handleSaveJob}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title="Delete application?"
        description="This removes the application and its notes from your tracker permanently."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default Dashboard;
