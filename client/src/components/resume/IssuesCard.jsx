import { AlertCircle } from "lucide-react";

const IssuesCard = ({ issues = [] }) => {
  if (!issues || issues.length === 0) return null;

  return (
    <div className="jt-card overflow-hidden">
      <div
        className="px-5 py-4 border-b flex items-center justify-between"
        style={{ borderColor: "var(--border)" }}
      >
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Issues found
        </h3>
        <span className="jt-badge badge-rejected tabular-nums">{issues.length}</span>
      </div>

      <ul className="divide-y" style={{ borderColor: "var(--border)" }}>
        {issues.map((issue, i) => (
          <li
            key={i}
            className="px-5 py-3 flex items-start gap-2.5 text-[13px]"
            style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" style={{ color: "var(--status-rejected)" }} />
            <span>{issue}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default IssuesCard;
