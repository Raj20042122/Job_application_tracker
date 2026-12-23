import { useState, useEffect } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { STATUSES } from "../utils/jobMeta";

const INTERVIEW_TYPES = [
  "Video call",
  "Phone call",
  "On-site",
  "Technical",
  "HR Round",
  "General",
  "Online Assessment"
];

function toDateInputValue(dateVal) {
  if (!dateVal) return "";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

const AddEditJobModal = ({ isOpen, onClose, onSave, initialData = null, defaultStatus = "Applied" }) => {
  const isEditing = Boolean(initialData?._id);

  const [title, setTitle] = useState(initialData?.title || initialData?.role || "");
  const [company, setCompany] = useState(initialData?.company || "");
  const [status, setStatus] = useState(initialData?.status || defaultStatus || "Applied");
  const [location, setLocation] = useState(initialData?.location || "");
  const [salary, setSalary] = useState(initialData?.salary || "");
  const [link, setLink] = useState(initialData?.link || initialData?.jobUrl || "");
  const [recruiterName, setRecruiterName] = useState(
    typeof initialData?.recruiter === "object"
      ? initialData?.recruiter?.name || ""
      : initialData?.recruiter || ""
  );
  const [recruiterEmail, setRecruiterEmail] = useState(
    typeof initialData?.recruiter === "object" ? initialData?.recruiter?.email || "" : ""
  );
  const [interviewDate, setInterviewDate] = useState(toDateInputValue(initialData?.interviewDate));
  const [interviewTime, setInterviewTime] = useState(initialData?.interviewTime || "");
  const [interviewType, setInterviewType] = useState(initialData?.interviewType || "Video call");
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) {
      toast.error("Role title and company are required");
      return;
    }

    setSaving(true);
    const payload = {
      title: title.trim(),
      company: company.trim(),
      status,
      location: location.trim(),
      salary: salary.trim(),
      link: link.trim(),
      recruiter: {
        name: recruiterName.trim(),
        email: recruiterEmail.trim()
      },
      notes: notes.trim(),
      interviewDate: interviewDate ? new Date(`${interviewDate}T12:00:00`).toISOString() : null,
      interviewTime: interviewTime.trim(),
      interviewType
    };

    try {
      await onSave(payload, initialData?._id);
      onClose();
    } catch {
      // error toast handled by caller
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--bg-overlay)", backdropFilter: "blur(3px)" }}
      onClick={() => !saving && onClose()}
    >
      <div
        className="jt-card w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-modal"
        style={{ boxShadow: "var(--shadow-lg)" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="job-modal-title"
      >
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: "var(--border)" }}
        >
          <div>
            <h2
              id="job-modal-title"
              className="text-[15px] font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              {isEditing ? "Edit application" : "New application"}
            </h2>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
              {isEditing
                ? "Update role details, stage, or interview schedule."
                : "Log a role to start tracking it across your pipeline."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)] transition-colors"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close"
          >
            <X size={17} />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="jt-title" className="jt-label">
                Role title <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <input
                id="jt-title"
                type="text"
                required
                placeholder="Senior Frontend Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="jt-input"
              />
            </div>

            <div>
              <label htmlFor="jt-company" className="jt-label">
                Company <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <input
                id="jt-company"
                type="text"
                required
                placeholder="Stripe"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="jt-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="jt-status" className="jt-label">
                Stage
              </label>
              <select
                id="jt-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="jt-input cursor-pointer"
              >
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jt-location" className="jt-label">
                Location
              </label>
              <input
                id="jt-location"
                type="text"
                placeholder="Remote / SF, CA"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="jt-input"
              />
            </div>

            <div>
              <label htmlFor="jt-salary" className="jt-label">
                Compensation
              </label>
              <input
                id="jt-salary"
                type="text"
                placeholder="$150k – $180k"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="jt-input"
              />
            </div>
          </div>

          <div>
            <label htmlFor="jt-link" className="jt-label">
              Posting URL
            </label>
            <input
              id="jt-link"
              type="text"
              placeholder="https://jobs.lever.co/..."
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="jt-input"
            />
          </div>

          {/* Recruiter section */}
          <div className="pt-4 border-t space-y-3" style={{ borderColor: "var(--border)" }}>
            <p className="text-[12px] font-semibold" style={{ color: "var(--text-primary)" }}>
              Contact / recruiter
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="jt-rec-name" className="jt-label">
                  Name
                </label>
                <input
                  id="jt-rec-name"
                  type="text"
                  placeholder="Sarah Chen"
                  value={recruiterName}
                  onChange={(e) => setRecruiterName(e.target.value)}
                  className="jt-input"
                />
              </div>
              <div>
                <label htmlFor="jt-rec-email" className="jt-label">
                  Email
                </label>
                <input
                  id="jt-rec-email"
                  type="email"
                  placeholder="sarah@company.com"
                  value={recruiterEmail}
                  onChange={(e) => setRecruiterEmail(e.target.value)}
                  className="jt-input"
                />
              </div>
            </div>
          </div>

          {/* Interview section */}
          <div className="pt-4 border-t space-y-3" style={{ borderColor: "var(--border)" }}>
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Interview or assessment date
              </p>
              {interviewDate && (
                <button
                  type="button"
                  onClick={() => {
                    setInterviewDate("");
                    setInterviewTime("");
                  }}
                  className="text-[12px] hover:underline"
                  style={{ color: "var(--text-muted)" }}
                >
                  Clear date
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="jt-int-date" className="jt-label">
                  Date
                </label>
                <input
                  id="jt-int-date"
                  type="date"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="jt-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="jt-int-time" className="jt-label">
                  Time
                </label>
                <input
                  id="jt-int-time"
                  type="text"
                  placeholder="2:30 PM EST"
                  value={interviewTime}
                  onChange={(e) => setInterviewTime(e.target.value)}
                  className="jt-input"
                />
              </div>
              <div>
                <label htmlFor="jt-int-type" className="jt-label">
                  Format
                </label>
                <select
                  id="jt-int-type"
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value)}
                  className="jt-input cursor-pointer"
                >
                  {INTERVIEW_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="jt-notes" className="jt-label">
              Notes
            </label>
            <textarea
              id="jt-notes"
              rows={3}
              placeholder="Talking points, referrals, compensation details, or prep reminders..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="jt-input resize-y"
            />
          </div>

          {/* Actions */}
          <div
            className="pt-4 border-t flex items-center justify-end gap-2"
            style={{ borderColor: "var(--border)" }}
          >
            <button type="button" onClick={onClose} disabled={saving} className="jt-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="jt-btn-primary">
              {saving ? "Saving…" : isEditing ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEditJobModal;
