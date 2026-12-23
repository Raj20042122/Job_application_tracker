import { useState } from "react";
import { Upload, FileText, X } from "lucide-react";
import toast from "react-hot-toast";

const MAX_BYTES = 5 * 1024 * 1024;

const UploadZone = ({ onFileSelect, jobDescription, setJobDescription, onAnalyze, file }) => {
  const [dragging, setDragging] = useState(false);

  const validateAndSelect = (selected) => {
    if (!selected) return;
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please choose a PDF file");
      return;
    }
    if (selected.size > MAX_BYTES) {
      toast.error("PDF must be 5 MB or smaller");
      return;
    }
    onFileSelect(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    validateAndSelect(e.dataTransfer.files?.[0]);
  };

  const handleChange = (e) => {
    validateAndSelect(e.target.files?.[0]);
    e.target.value = "";
  };

  const formatSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-2xl mx-auto w-full space-y-6">
      <div>
        <h2
          className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
          style={{ color: "var(--text-primary)" }}
        >
          Resume check
        </h2>
        <p className="mt-1.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
          Upload a PDF to review section coverage, formatting, and keyword match against a target role.
        </p>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className="jt-card p-8 sm:p-10 text-center relative transition-colors"
        style={{
          borderStyle: "dashed",
          borderColor: dragging || file ? "var(--accent)" : "var(--border-strong)",
          backgroundColor: dragging ? "var(--accent-soft)" : "var(--bg-surface)"
        }}
      >
        {!file ? (
          <>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Upload resume PDF"
            />
            <div
              className="w-11 h-11 rounded-lg border mx-auto flex items-center justify-center mb-3"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)"
              }}
            >
              <Upload size={19} />
            </div>
            <p className="text-[14px] font-medium" style={{ color: "var(--text-primary)" }}>
              Drop your PDF here, or click to browse
            </p>
            <p className="mt-1 text-[12px]" style={{ color: "var(--text-muted)" }}>
              PDF format · up to 5 MB · analyzed on upload and never stored
            </p>
          </>
        ) : (
          <div className="flex items-center justify-between gap-4 max-w-md mx-auto text-left">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent-border)",
                  color: "var(--accent)"
                }}
              >
                <FileText size={18} />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {file.name}
                </p>
                <p className="text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                  PDF · {formatSize(file.size)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onFileSelect(null)}
              className="p-1.5 rounded-md hover:bg-[var(--bg-subtle)] shrink-0"
              style={{ color: "var(--text-muted)" }}
              title="Remove file"
              aria-label="Remove selected file"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Optional Job Description */}
      <div className="jt-card p-5 space-y-2">
        <label htmlFor="jd-input" className="jt-label mb-0">
          Job description <span style={{ color: "var(--text-muted)" }}>(optional)</span>
        </label>
        <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
          Paste a posting to compare your resume against its specific keywords.
        </p>
        <textarea
          id="jd-input"
          rows={5}
          className="jt-input resize-y leading-relaxed"
          placeholder="Paste requirements, responsibilities, or preferred skills…"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={!file}
          className="jt-btn-primary px-5 py-2.5"
        >
          Run check
        </button>
      </div>
    </div>
  );
};

export default UploadZone;
