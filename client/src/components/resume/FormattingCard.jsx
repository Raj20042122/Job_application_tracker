import { Check, X } from "lucide-react";

const FormattingCard = ({ formatting = {} }) => {
  const {
    wordCount = 0,
    wordCountLabel = "—",
    bulletPoints = 0,
    hasEmail = false,
    hasPhone = false,
    hasLinks = false
  } = formatting;

  const checks = [
    { label: "Email address", ok: hasEmail },
    { label: "Phone number", ok: hasPhone },
    { label: "Portfolio or LinkedIn link", ok: hasLinks }
  ];

  const isIdealWords = wordCountLabel === "Ideal";

  return (
    <div className="jt-card overflow-hidden">
      <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Formatting &amp; essentials
        </h3>
      </div>

      <div className="p-5 space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-lg border" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}>
            <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Word count
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-[22px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {wordCount}
              </span>
              <span className={`jt-badge ${isIdealWords ? "badge-offer" : "badge-interview"}`}>
                {wordCountLabel}
              </span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg border" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-subtle)" }}>
            <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Bullet points
            </p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-[22px] font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {bulletPoints}
              </span>
              <span className={`jt-badge ${bulletPoints >= 5 ? "badge-offer" : "badge-interview"}`}>
                {bulletPoints >= 5 ? "Good" : "Low"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {checks.map((item) => (
            <div key={item.label} className="flex items-center justify-between text-[13px] py-1">
              <span style={{ color: "var(--text-secondary)" }}>{item.label}</span>
              {item.ok ? (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium" style={{ color: "var(--status-offer)" }}>
                  <Check size={14} />
                  Detected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[12px] font-medium" style={{ color: "var(--status-rejected)" }}>
                  <X size={14} />
                  Not found
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FormattingCard;
