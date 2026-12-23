import { useState, useEffect, useCallback } from "react";
import api from "../services/api";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from "lucide-react";
import toast from "react-hot-toast";
import ApplicationDetailsModal from "../components/ApplicationDetailsModal";
import AddEditJobModal from "../components/AddEditJobModal";
import ConfirmDialog from "../components/ConfirmDialog";
import { formatDate, formatShortDate, getDaysUntil, formatRelativeDay, getStatusMeta } from "../utils/jobMeta";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CalendarPage = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(() => today.getDate());
  const [scheduledJobs, setScheduledJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToEdit, setJobToEdit] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await api.get("/interviews", { params: { upcoming: "false" } });
      setScheduledJobs(res.data || []);
    } catch {
      toast.error("Couldn't load calendar events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/interviews", { params: { upcoming: "false" } })
      .then((res) => {
        if (active) setScheduledJobs(res.data || []);
      })
      .catch(() => {
        if (active) toast.error("Couldn't load calendar events");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleRefresh = () => fetchEvents();
    window.addEventListener("job-updated", handleRefresh);
    return () => {
      active = false;
      window.removeEventListener("job-updated", handleRefresh);
    };
  }, [fetchEvents]);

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
      await api.put(`/jobs/${jobId}`, jobData);
      toast.success("Application updated");
      setJobToEdit(null);
      notifyUpdated();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to update application");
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

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const goToMonth = (nextYear, nextMonth) => {
    const nextDate = new Date(nextYear, nextMonth, 1);
    const maxDays = new Date(nextDate.getFullYear(), nextDate.getMonth() + 1, 0).getDate();
    setCurrentDate(nextDate);
    if (nextDate.getFullYear() === today.getFullYear() && nextDate.getMonth() === today.getMonth()) {
      setSelectedDay(today.getDate());
    } else {
      setSelectedDay((d) => Math.min(d, maxDays));
    }
  };

  const goToday = () => {
    setCurrentDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDay(today.getDate());
  };

  const eventsByDay = {};
  scheduledJobs.forEach((job) => {
    if (!job.interviewDate) return;
    const d = new Date(job.interviewDate);
    if (Number.isNaN(d.getTime())) return;
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!eventsByDay[day]) eventsByDay[day] = [];
      eventsByDay[day].push(job);
    }
  });

  const selectedDayEvents = eventsByDay[selectedDay] || [];
  const upcomingAll = scheduledJobs
    .filter((j) => {
      const days = getDaysUntil(j.interviewDate);
      return days !== null && days >= 0;
    })
    .sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate));

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2
            className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
            style={{ color: "var(--text-primary)" }}
          >
            Calendar
          </h2>
          <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
            Scheduled interviews, phone screens, and assessment deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button type="button" onClick={goToday} className="jt-btn-secondary py-1.5 px-3 text-[12px]">
            Today
          </button>
          <div
            className="inline-flex items-center rounded-lg border p-0.5"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={() => goToMonth(year, month - 1)}
              className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-secondary)" }}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span
              className="text-[13px] font-medium px-3 min-w-[136px] text-center tabular-nums"
              style={{ color: "var(--text-primary)" }}
            >
              {MONTH_NAMES[month]} {year}
            </span>
            <button
              type="button"
              onClick={() => goToMonth(year, month + 1)}
              className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-secondary)" }}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Month Grid */}
        <div className="lg:col-span-8 jt-card overflow-hidden">
          <div
            className="grid grid-cols-7 border-b"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}
          >
            {DAY_NAMES.map((day) => (
              <div
                key={day}
                className="py-2.5 text-center text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div
                key={`empty-${i}`}
                className="min-h-[76px] sm:min-h-[96px] border-b border-r"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "color-mix(in srgb, var(--bg-subtle) 55%, transparent)"
                }}
              />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNumber = i + 1;
              const events = eventsByDay[dayNumber] || [];
              const isToday = isCurrentMonth && today.getDate() === dayNumber;
              const isSelected = selectedDay === dayNumber;
              const colIdx = (firstDayIndex + i) % 7;

              return (
                <button
                  type="button"
                  key={`day-${dayNumber}`}
                  onClick={() => setSelectedDay(dayNumber)}
                  className={`min-h-[76px] sm:min-h-[96px] p-2 text-left border-b flex flex-col transition-colors ${
                    colIdx !== 6 ? "border-r" : ""
                  }`}
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: isSelected ? "var(--accent-soft)" : "transparent"
                  }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="text-[12px] font-medium tabular-nums inline-flex items-center justify-center rounded-full"
                      style={
                        isToday
                          ? {
                              width: 22,
                              height: 22,
                              backgroundColor: "var(--btn-primary-bg)",
                              color: "var(--btn-primary-text)"
                            }
                          : {
                              color: isSelected ? "var(--accent)" : "var(--text-secondary)",
                              fontWeight: isSelected ? 600 : 500
                            }
                      }
                    >
                      {dayNumber}
                    </span>
                  </div>

                  <div className="mt-1.5 space-y-1 w-full overflow-hidden">
                    {events.slice(0, 2).map((evt) => (
                      <div
                        key={evt._id}
                        className="px-1.5 py-0.5 rounded text-[11px] font-medium truncate border"
                        style={{
                          backgroundColor: "var(--status-interview-bg)",
                          borderColor: "var(--status-interview-bd)",
                          color: "var(--status-interview)"
                        }}
                        title={`${evt.company} — ${evt.title}`}
                      >
                        {evt.company}
                      </div>
                    ))}
                    {events.length > 2 && (
                      <span className="text-[10px] pl-1 block" style={{ color: "var(--text-muted)" }}>
                        +{events.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Agenda */}
        <div className="lg:col-span-4 space-y-6">
          {/* Selected Day */}
          <div className="jt-card overflow-hidden">
            <div
              className="px-5 py-4 border-b flex items-center justify-between"
              style={{ borderColor: "var(--border)" }}
            >
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Selected day
                </p>
                <h3 className="text-[14px] font-semibold mt-0.5" style={{ color: "var(--text-primary)" }}>
                  {MONTH_NAMES[month]} {selectedDay}, {year}
                </h3>
              </div>
              <span className="jt-badge badge-wishlist tabular-nums">
                {selectedDayEvents.length}
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-[13px]" style={{ color: "var(--text-muted)" }}>
                Loading…
              </div>
            ) : selectedDayEvents.length === 0 ? (
              <div className="p-8 text-center">
                <CalendarIcon size={20} className="mx-auto mb-2" style={{ color: "var(--text-muted)" }} />
                <p className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
                  Nothing scheduled this day
                </p>
                <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                  Pick another date or add an interview date to an application.
                </p>
              </div>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {selectedDayEvents.map((job) => (
                  <button
                    key={job._id}
                    type="button"
                    onClick={() => setSelectedJob(job)}
                    className="w-full text-left px-5 py-4 hover:bg-[var(--bg-subtle)] transition-colors block"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                          {job.company}
                        </p>
                        <p className="text-[12px] truncate" style={{ color: "var(--text-secondary)" }}>
                          {job.title}
                        </p>
                      </div>
                      <span className="jt-badge badge-interview shrink-0">
                        {job.interviewType || "Video call"}
                      </span>
                    </div>
                    {job.interviewTime && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
                        <Clock size={12} />
                        {job.interviewTime}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming list */}
          <div className="jt-card overflow-hidden">
            <div className="px-5 py-3.5 border-b" style={{ borderColor: "var(--border)" }}>
              <h3 className="text-[13px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Coming up
              </h3>
            </div>
            {upcomingAll.length === 0 ? (
              <p className="px-5 py-6 text-[12px] text-center" style={{ color: "var(--text-muted)" }}>
                No upcoming interviews yet.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--border)" }}>
                {upcomingAll.slice(0, 5).map((job) => {
                  const days = getDaysUntil(job.interviewDate);
                  return (
                    <button
                      key={job._id}
                      type="button"
                      onClick={() => {
                        const d = new Date(job.interviewDate);
                        setCurrentDate(new Date(d.getFullYear(), d.getMonth(), 1));
                        setSelectedDay(d.getDate());
                      }}
                      className="w-full text-left px-5 py-3 hover:bg-[var(--bg-subtle)] transition-colors flex items-center justify-between gap-3"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                          {job.company}
                        </p>
                        <p className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                          {formatShortDate(job.interviewDate)}
                          {job.interviewTime ? ` · ${job.interviewTime}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium tabular-nums shrink-0" style={{ color: "var(--text-secondary)" }}>
                        {formatRelativeDay(days)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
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
        key={`cal-edit-${jobToEdit?._id || "closed"}`}
        isOpen={Boolean(jobToEdit)}
        onClose={() => setJobToEdit(null)}
        initialData={jobToEdit}
        onSave={handleSaveJob}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTargetId)}
        title="Delete application?"
        description={`This permanently removes ${
          scheduledJobs.find((j) => j._id === deleteTargetId)?.company || "this application"
        }${
          scheduledJobs.find((j) => j._id === deleteTargetId)?.interviewDate
            ? ` and its ${formatDate(scheduledJobs.find((j) => j._id === deleteTargetId).interviewDate)} interview`
            : ""
        }.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
};

export default CalendarPage;
