const PRIORITY_ORDER = { high: 1, medium: 2, low: 3 };
const PRIORITY_BADGE = {
  high: "badge-rejected",
  medium: "badge-interview",
  low: "badge-wishlist"
};

const SuggestionsCard = ({ suggestions = [] }) => {
  if (!suggestions || suggestions.length === 0) {
    return (
      <div className="jt-card p-5">
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Suggestions
        </h3>
        <p className="mt-2 text-[13px]" style={{ color: "var(--text-muted)" }}>
          No major improvements flagged. Your resume structure looks solid.
        </p>
      </div>
    );
  }

  const sorted = [...suggestions].sort(
    (a, b) => (PRIORITY_ORDER[a.priority] || 4) - (PRIORITY_ORDER[b.priority] || 4)
  );

  return (
    <div className="jt-card overflow-hidden">
      <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          What to improve
        </h3>
      </div>

      <div className="divide-y" style={{ borderColor: "var(--border)" }}>
        {sorted.map((sug, i) => (
          <div
            key={i}
            className="px-5 py-3.5 flex items-start gap-3"
            style={{ borderColor: "var(--border)" }}
          >
            <span className={`jt-badge shrink-0 capitalize mt-0.5 ${PRIORITY_BADGE[sug.priority] || "badge-wishlist"}`}>
              {sug.priority}
            </span>
            <p className="text-[13px] leading-relaxed" style={{ color: "var(--text-primary)" }}>
              {sug.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SuggestionsCard;
