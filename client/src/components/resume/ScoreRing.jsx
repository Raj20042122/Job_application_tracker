import { useEffect, useState } from "react";

const ScoreRing = ({ score = 0, grade = "D", gradeLabel = "" }) => {
  const target = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const [displayScore, setDisplayScore] = useState(0);
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setDisplayScore(target));
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const offset = circumference - (displayScore / 100) * circumference;

  let strokeColor = "var(--status-rejected)";
  let badgeClass = "badge-rejected";
  if (grade === "A") {
    strokeColor = "var(--status-offer)";
    badgeClass = "badge-offer";
  } else if (grade === "B") {
    strokeColor = "var(--accent)";
    badgeClass = "badge-applied";
  } else if (grade === "C") {
    strokeColor = "var(--status-interview)";
    badgeClass = "badge-interview";
  }

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke="var(--bg-subtle)"
            strokeWidth="8"
          />
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.7s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-[26px] font-semibold leading-none tabular-nums"
            style={{ color: "var(--text-primary)" }}
          >
            {target}
          </span>
          <span className="text-[11px] mt-0.5 tabular-nums" style={{ color: "var(--text-muted)" }}>
            / 100
          </span>
        </div>
      </div>

      <div className="min-w-0">
        <span className={`jt-badge ${badgeClass}`}>Grade {grade}</span>
        <p className="mt-2 text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          {gradeLabel || "Resume score"}
        </p>
        <p className="mt-0.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
          Weighted across keywords (50%), sections (30%), and formatting (20%).
        </p>
      </div>
    </div>
  );
};

export default ScoreRing;
