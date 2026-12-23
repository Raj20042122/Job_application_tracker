import { Check, X } from "lucide-react";

const SECTION_LABELS = {
  contact: "Contact details",
  summary: "Professional summary",
  skills: "Skills / tools",
  experience: "Work experience",
  education: "Education",
  projects: "Projects / portfolio",
  certifications: "Certifications"
};

const SectionChecklist = ({ sections = {} }) => {
  const entries = Object.entries(sections);

  return (
    <div className="jt-card overflow-hidden">
      <div
        className="px-5 py-4 border-b flex items-center justify-between"
        style={{ borderColor: "var(--border)" }}
      >
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Standard sections
        </h3>
        <span className="text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
          {entries.filter(([, ok]) => ok).length} of {entries.length} found
        </span>
      </div>

      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {entries.map(([key, present]) => (
          <div
            key={key}
            className="px-5 py-3 flex items-center justify-between text-[13px]"
            style={{ borderColor: "var(--border)" }}
          >
            <span style={{ color: present ? "var(--text-primary)" : "var(--text-secondary)" }}>
              {SECTION_LABELS[key] || key}
            </span>
            {present ? (
              <span
                className="inline-flex items-center gap-1 text-[12px] font-medium"
                style={{ color: "var(--status-offer)" }}
              >
                <Check size={14} />
                Found
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1 text-[12px] font-medium"
                style={{ color: "var(--status-rejected)" }}
              >
                <X size={14} />
                Missing
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SectionChecklist;
