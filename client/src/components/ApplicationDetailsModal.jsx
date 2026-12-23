import { useState, useEffect } from "react";
import {
  X,
  MapPin,
  DollarSign,
  Calendar,
  Mail,
  ExternalLink,
  Pencil,
  Trash2,
  Check,
  User
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import {
  STATUSES,
  getStatusMeta,
  getInitials,
  formatDate,
  getCompanyMonogramStyle,
  safeUrl
} from "../utils/jobMeta";

const ApplicationDetailsModal = ({
  isOpen,
  onClose,
  job,
  onUpdateStatus,
  onSaveNotes,
  onEdit,
  onDelete
}) => {
  const { isDark } = useTheme();
  const [notes, setNotes] = useState(job?.notes || "");
  const [savingNotes, setSavingNotes] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen || !job) return null;

  const isDirty = notes !== (job.notes || "");
  const statusMeta = getStatusMeta(job.status);
  const monogram = getCompanyMonogramStyle(job.company, isDark);
  const externalLink = safeUrl(job.link);

  const handleSaveNotes = async () => {
    if (!onSaveNotes) return;
    setSavingNotes(true);
    try {
      await onSaveNotes(job._id, notes);
      setSavedFlag(true);
      setTimeout(() => setSavedFlag(false), 2000);
    } finally {
      setSavingNotes(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      style={{ backgroundColor: "var(--bg-overlay)", backdropFilter: "blur(2px)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full flex flex-col border-l overflow-hidden animate-modal"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-lg)"
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div
          className="px-6 py-5 border-b flex items-start justify-between gap-4 shrink-0"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[13px] font-semibold shrink-0"
              style={{ backgroundColor: monogram.bg, color: monogram.fg }}
            >
              {getInitials(job.company)}
            </div>
            <div className="min-w-0">
              <h2
                className="text-[17px] font-semibold leading-snug tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {job.title}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
                <span className="truncate">{job.company}</span>
                {externalLink && (
                  <>
                    <span style={{ color: "var(--border-strong)" }}>·</span>
                    <a
                      href={externalLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline shrink-0"
                      style={{ color: "var(--accent)" }}
                    >
                      <span>Posting</span>
                      <ExternalLink size={12} />
                    </a>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)] shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Action toolbar */}
        <div
          className="px-6 py-3 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}
        >
          <div className="flex items-center gap-2">
            <span className="text-[12px]" style={{ color: "var(--text-muted)" }}>
              Stage
            </span>
            <select
              value={job.status}
              onChange={(e) => onUpdateStatus(job._id, e.target.value)}
              className={`jt-badge ${statusMeta.badgeClass} py-1 px-2.5 cursor-pointer outline-none`}
            >
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            {onEdit && (
              <button type="button" onClick={() => onEdit(job)} className="jt-btn-secondary py-1 px-2.5 text-[12px]">
                <Pencil size={13} />
                <span>Edit</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(job._id)}
                className="p-1.5 rounded-md transition-colors hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                style={{ color: "var(--text-muted)" }}
                title="Delete application"
                aria-label="Delete application"
              >
                <Trash2 size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Metadata list */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-lg border" style={{ borderColor: "var(--border)" }}>
              <dt className="text-[11px] font-medium uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <DollarSign size={12} />
                Compensation
              </dt>
              <dd className="mt-1 text-[13px] font-medium tabular-nums" style={{ color: "var(--text-primary)" }}>
                {job.salary || "Not specified"}
              </dd>
            </div>

            <div className="p-3.5 rounded-lg border" style={{ borderColor: "var(--border)" }}>
              <dt className="text-[11px] font-medium uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <MapPin size={12} />
                Location
              </dt>
              <dd className="mt-1 text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                {job.location || "Not specified"}
              </dd>
            </div>

            <div className="p-3.5 rounded-lg border sm:col-span-2" style={{ borderColor: "var(--border)" }}>
              <dt className="text-[11px] font-medium uppercase tracking-wider flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <Calendar size={12} />
                Date logged
              </dt>
              <dd className="mt-1 text-[13px] font-medium tabular-nums" style={{ color: "var(--text-primary)" }}>
                {formatDate(job.createdAt || job.date)}
              </dd>
            </div>
          </dl>

          {/* Interview schedule */}
          {job.interviewDate && (
            <div
              className="p-4 rounded-lg border"
              style={{
                backgroundColor: "var(--status-interview-bg)",
                borderColor: "var(--status-interview-bd)"
              }}
            >
              <p
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: "var(--status-interview)" }}
              >
                Scheduled interview
              </p>
              <p className="mt-1 text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                {formatDate(job.interviewDate, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric"
                })}
                {job.interviewTime ? ` · ${job.interviewTime}` : ""}
              </p>
              <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-secondary)" }}>
                {job.interviewType || "Video call"}
              </p>
            </div>
          )}

          {/* Recruiter contact */}
          {(job.recruiter?.name || job.recruiter?.email) && (
            <div className="pt-4 border-t space-y-2.5" style={{ borderColor: "var(--border)" }}>
              <h3 className="text-[12px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Contact
              </h3>
              <div className="space-y-1.5 text-[13px]">
                {job.recruiter?.name && (
                  <p className="flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                    <User size={14} style={{ color: "var(--text-muted)" }} />
                    <span>{job.recruiter.name}</span>
                  </p>
                )}
                {job.recruiter?.email && (
                  <a
                    href={`mailto:${job.recruiter.email}`}
                    className="flex items-center gap-2 hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    <Mail size={14} />
                    <span>{job.recruiter.email}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="pt-4 border-t space-y-2.5" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between">
              <label htmlFor="detail-notes" className="text-[12px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Notes &amp; prep
              </label>
              {savedFlag && (
                <span className="inline-flex items-center gap-1 text-[12px]" style={{ color: "var(--accent)" }}>
                  <Check size={13} />
                  Saved
                </span>
              )}
            </div>
            <textarea
              id="detail-notes"
              rows={6}
              placeholder="Write down interview questions, feedback, next steps, or compensation notes…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="jt-input resize-y leading-relaxed"
            />
            {onSaveNotes && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={!isDirty || savingNotes}
                  className="jt-btn-primary py-1.5 px-3 text-[12px]"
                >
                  {savingNotes ? "Saving…" : "Save notes"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailsModal;
