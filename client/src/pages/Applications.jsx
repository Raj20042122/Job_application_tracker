import { useState, useEffect, useCallback } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../services/api";
import { useTheme } from "../context/ThemeContext";
import {
  Search,
  LayoutGrid,
  List,
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  ArrowUpDown,
  Calendar
} from "lucide-react";
import toast from "react-hot-toast";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";
import AddEditJobModal from "../components/AddEditJobModal";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  STATUSES,
  getStatusMeta,
  getStatusColors,
  getInitials,
  formatShortDate,
  getCompanyMonogramStyle,
  safeUrl
} from "../utils/jobMeta";

const Applications = () => {
  const { onOpenAddJob } = useOutletContext() || {};
  const { isDark } = useTheme();
  const statusColors = getStatusColors(isDark);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("kanban");

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortBy, setSortBy] = useState("-createdAt");

  // Drag-and-drop state
  const [draggedJobId, setDraggedJobId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  // Modals
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToEdit, setJobToEdit] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      const res = await api.get("/jobs", {
        params: {
          search: search.trim() || undefined,
          status: viewMode === "table" && filterStatus !== "All" ? filterStatus : undefined,
          sort: sortBy
        }
      });
      setJobs(res.data.data || []);
    } catch {
      toast.error("Couldn't load applications");
    } finally {
      setLoading(false);
    }
  }, [search, filterStatus, sortBy, viewMode]);

  useEffect(() => {
    const delay = setTimeout(fetchApplications, 200);
    return () => clearTimeout(delay);
  }, [fetchApplications]);

  useEffect(() => {
    const handleRefresh = () => fetchApplications();
    window.addEventListener("job-updated", handleRefresh);
    return () => window.removeEventListener("job-updated", handleRefresh);
  }, [fetchApplications]);

  const notifyUpdated = () => {
    window.dispatchEvent(new CustomEvent("job-updated"));
  };

  const handleUpdateStatus = async (jobId, newStatus) => {
    const prevJobs = jobs;
    const target = jobs.find((j) => j._id === jobId);
    if (!target || target.status === newStatus) return;

    // Optimistic update
    setJobs((curr) => curr.map((j) => (j._id === jobId ? { ...j, status: newStatus } : j)));
    if (selectedJob?._id === jobId) {
      setSelectedJob((prev) => ({ ...prev, status: newStatus }));
    }

    try {
      await api.put(`/jobs/${jobId}`, { status: newStatus });
      toast.success(`Moved to ${getStatusMeta(newStatus).label}`);
      notifyUpdated();
    } catch {
      setJobs(prevJobs);
      if (selectedJob?._id === jobId) {
        setSelectedJob(target);
      }
      toast.error("Failed to move application");
    }
  };

  const handleSaveNotes = async (jobId, notes) => {
    try {
      const res = await api.put(`/jobs/${jobId}`, { notes });
      toast.success("Notes saved");
      if (res.data?.data) {
        setJobs((curr) => curr.map((j) => (j._id === jobId ? res.data.data : j)));
        if (selectedJob?._id === jobId) setSelectedJob(res.data.data);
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

  // Drag handlers
  const handleDragStart = (e, jobId) => {
    setDraggedJobId(jobId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", jobId);
  };

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverCol !== colId) setDragOverCol(colId);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    const jobId = e.dataTransfer.getData("text/plain") || draggedJobId;
    setDragOverCol(null);
    setDraggedJobId(null);
    if (jobId) {
      handleUpdateStatus(jobId, colId);
    }
  };

  const handleDragEnd = () => {
    setDragOverCol(null);
    setDraggedJobId(null);
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
            style={{ color: "var(--text-primary)" }}
          >
            Applications
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
            Drag cards between stages or switch to the table view for bulk scanning.
          </p>
        </div>

        {/* View switcher */}
        <div
          className="inline-flex items-center p-1 rounded-lg border self-start sm:self-auto"
          style={{ backgroundColor: "var(--bg-subtle)", borderColor: "var(--border)" }}
        >
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-all"
            style={{
              backgroundColor: viewMode === "kanban" ? "var(--bg-surface)" : "transparent",
              color: viewMode === "kanban" ? "var(--text-primary)" : "var(--text-secondary)",
              boxShadow: viewMode === "kanban" ? "var(--shadow-sm)" : "none"
            }}
          >
            <LayoutGrid size={14} />
            <span>Board</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-all"
            style={{
              backgroundColor: viewMode === "table" ? "var(--bg-surface)" : "transparent",
              color: viewMode === "table" ? "var(--text-primary)" : "var(--text-secondary)",
              boxShadow: viewMode === "table" ? "var(--shadow-sm)" : "none"
            }}
          >
            <List size={14} />
            <span>Table</span>
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              placeholder="Search role, company, or location…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="jt-input py-1.5 pl-8"
            />
          </div>

          {viewMode === "table" && (
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="jt-input py-1.5 px-2.5 w-36 cursor-pointer"
              aria-label="Filter by stage"
            >
              <option value="All">All stages</option>
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-[12px] tabular-nums mr-1" style={{ color: "var(--text-muted)" }}>
            {jobs.length} {jobs.length === 1 ? "role" : "roles"}
          </span>
          <ArrowUpDown size={14} style={{ color: "var(--text-muted)" }} />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="jt-input py-1.5 px-2.5 w-36 cursor-pointer"
            aria-label="Sort applications"
          >
            <option value="-createdAt">Newest first</option>
            <option value="createdAt">Oldest first</option>
            <option value="company">Company A–Z</option>
            <option value="-company">Company Z–A</option>
            <option value="status">Stage</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-20 text-center text-[13px]" style={{ color: "var(--text-muted)" }}>
          Loading applications…
        </div>
      ) : jobs.length === 0 && (search || (viewMode === "table" && filterStatus !== "All")) ? (
        <div className="jt-card p-14 text-center">
          <p className="text-[15px] font-medium" style={{ color: "var(--text-primary)" }}>
            No matching applications
          </p>
          <p className="mt-1 text-[13px]" style={{ color: "var(--text-muted)" }}>
            Try adjusting your search query or filters.
          </p>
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
        </div>
      ) : jobs.length === 0 ? (
        <div className="jt-card p-14 text-center">
          <p className="text-[15px] font-medium" style={{ color: "var(--text-primary)" }}>
            Your pipeline is empty
          </p>
          <p className="mt-1 text-[13px] max-w-sm mx-auto" style={{ color: "var(--text-muted)" }}>
            Start by adding a role you&apos;ve applied to or want to keep an eye on.
          </p>
          <button type="button" onClick={() => onOpenAddJob?.()} className="jt-btn-primary mt-5">
            <Plus size={15} />
            <span>Add first application</span>
          </button>
        </div>
      ) : viewMode === "kanban" ? (
        /* Horizontal scrollable board with spacious fixed-width columns */
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          {STATUSES.map((col) => {
            const colJobs = jobs.filter((j) => j.status === col.id);
            const isOver = dragOverCol === col.id;
            return (
              <div
                key={col.id}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={() => setDragOverCol((curr) => (curr === col.id ? null : curr))}
                onDrop={(e) => handleDrop(e, col.id)}
                className="w-[272px] shrink-0 rounded-xl border p-2.5 flex flex-col min-h-[420px] transition-colors"
                style={{
                  backgroundColor: isOver ? "var(--accent-soft)" : "var(--bg-subtle)",
                  borderColor: isOver ? "var(--accent)" : "var(--border)"
                }}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-1.5 pt-1 pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: statusColors[col.id] }}
                    />
                    <h3
                      className="text-[13px] font-semibold truncate"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {col.label}
                    </h3>
                    <span
                      className="text-[12px] tabular-nums"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {colJobs.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenAddJob?.(col.id)}
                    className="p-1 rounded-md transition-colors hover:bg-[var(--bg-hover)]"
                    style={{ color: "var(--text-muted)" }}
                    title={`Add to ${col.label}`}
                    aria-label={`Add application to ${col.label}`}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                {/* Cards */}
                <div className="space-y-2 flex-1">
                  {colJobs.length === 0 ? (
                    <div
                      className="h-24 rounded-lg border border-dashed flex items-center justify-center text-[12px]"
                      style={{ borderColor: "var(--border-strong)", color: "var(--text-muted)" }}
                    >
                      Drop card here
                    </div>
                  ) : (
                    colJobs.map((job) => {
                      const isDragging = draggedJobId === job._id;
                      const jobUrl = safeUrl(job.link);
                      return (
                        <div
                          key={job._id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, job._id)}
                          onDragEnd={handleDragEnd}
                          onClick={() => setSelectedJob(job)}
                          className={`jt-card-interactive p-3.5 cursor-pointer select-none ${
                            isDragging ? "opacity-40" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="text-[12px] font-medium truncate"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {job.company}
                            </span>
                            {jobUrl && (
                              <a
                                href={jobUrl}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="p-0.5 rounded hover:bg-[var(--bg-subtle)] shrink-0"
                                style={{ color: "var(--text-muted)" }}
                                title="Open posting"
                                aria-label="Open posting"
                              >
                                <ExternalLink size={12} />
                              </a>
                            )}
                          </div>

                          <h4
                            className="mt-1 text-[13px] font-semibold leading-snug line-clamp-2"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {job.title}
                          </h4>

                          {(job.salary || job.location || job.interviewDate) && (
                            <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                              {job.salary && (
                                <span
                                  className="px-1.5 py-0.5 rounded border tabular-nums"
                                  style={{
                                    backgroundColor: "var(--bg-subtle)",
                                    borderColor: "var(--border)",
                                    color: "var(--text-secondary)"
                                  }}
                                >
                                  {job.salary}
                                </span>
                              )}
                              {job.location && (
                                <span
                                  className="px-1.5 py-0.5 rounded border truncate max-w-[160px]"
                                  style={{
                                    borderColor: "var(--border)",
                                    color: "var(--text-muted)"
                                  }}
                                >
                                  {job.location}
                                </span>
                              )}
                              {job.interviewDate && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border badge-interview tabular-nums">
                                  <Calendar size={10} />
                                  {formatShortDate(job.interviewDate)}
                                </span>
                              )}
                            </div>
                          )}

                          <div
                            className="mt-3 pt-2.5 border-t flex items-center justify-between gap-2 text-[11px]"
                            style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                          >
                            <span className="tabular-nums">
                              {formatShortDate(job.createdAt || job.date)}
                            </span>

                            <select
                              value={job.status}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => handleUpdateStatus(job._id, e.target.value)}
                              className="bg-transparent text-[11px] font-medium outline-none cursor-pointer hover:underline"
                              style={{ color: "var(--text-secondary)" }}
                              aria-label={`Move ${job.title} to stage`}
                            >
                              {STATUSES.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.short}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table view */
        <div className="jt-card overflow-hidden">
          <div className="overflow-x-auto">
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
                  <th className="px-4 py-2.5">Compensation</th>
                  <th className="px-4 py-2.5 hidden md:table-cell">Location</th>
                  <th className="px-4 py-2.5 hidden lg:table-cell">Contact</th>
                  <th className="px-4 py-2.5 hidden sm:table-cell">Added</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {jobs.map((job) => {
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
                            <p className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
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
                        >
                          {STATUSES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-[12px] tabular-nums" style={{ color: "var(--text-primary)" }}>
                        {job.salary || <span style={{ color: "var(--text-muted)" }}>—</span>}
                      </td>

                      <td className="px-4 py-3.5 hidden md:table-cell text-[12px] truncate max-w-[160px]" style={{ color: "var(--text-secondary)" }}>
                        {job.location || <span style={{ color: "var(--text-muted)" }}>—</span>}
                      </td>

                      <td className="px-4 py-3.5 hidden lg:table-cell text-[12px] truncate max-w-[140px]" style={{ color: "var(--text-secondary)" }}>
                        {job.recruiter?.name || <span style={{ color: "var(--text-muted)" }}>—</span>}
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
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTargetId(job._id)}
                            className="p-1.5 rounded-md hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                            style={{ color: "var(--text-muted)" }}
                            title="Delete"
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
          </div>
        </div>
      )}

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
        key={`apps-edit-${jobToEdit?._id || "closed"}`}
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

export default Applications;
