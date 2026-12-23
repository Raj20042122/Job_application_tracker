const KeywordPanel = ({ matched = [], missing = [], matchPercent }) => {
  return (
    <div className="jt-card overflow-hidden">
      <div
        className="px-5 py-4 border-b flex items-center justify-between"
        style={{ borderColor: "var(--border)" }}
      >
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Keywords
        </h3>
        {typeof matchPercent === "number" && (
          <span className="text-[12px] font-medium tabular-nums" style={{ color: "var(--text-secondary)" }}>
            {matchPercent}% match
          </span>
        )}
      </div>

      <div className="p-5 space-y-5">
        <div>
          <p className="text-[12px] font-medium mb-2.5" style={{ color: "var(--text-secondary)" }}>
            Matched ({matched.length})
          </p>
          {matched.length === 0 ? (
            <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
              No target keywords detected in this PDF.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {matched.map((kw, i) => (
                <span key={`${kw}-${i}`} className="jt-badge badge-offer">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium mb-2.5" style={{ color: "var(--text-secondary)" }}>
            Missing ({missing.length})
          </p>
          {missing.length === 0 ? (
            <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
              No major missing keywords found.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {missing.map((kw, i) => (
                <span key={`${kw}-${i}`} className="jt-badge badge-rejected">
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KeywordPanel;
