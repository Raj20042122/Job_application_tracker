import { useState, useEffect } from "react";
import api from "../services/api";
import { useTheme } from "../context/ThemeContext";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import toast from "react-hot-toast";
import { getStatusColors, STATUSES } from "../utils/jobMeta";

const Analytics = () => {
  const { isDark } = useTheme();
  const statusColors = getStatusColors(isDark);
  const accentColor = isDark ? "#52B19F" : "#1B6B5C";

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get("/jobs/stats")
      .then((res) => {
        if (active) setStats(res.data);
      })
      .catch(() => toast.error("Couldn't load analytics"))
      .finally(() => {
        if (active) setLoading(false);
      });

    const handleRefresh = () => {
      api
        .get("/jobs/stats")
        .then((res) => setStats(res.data))
        .catch(() => {});
    };
    window.addEventListener("job-updated", handleRefresh);
    return () => {
      active = false;
      window.removeEventListener("job-updated", handleRefresh);
    };
  }, []);

  const total = stats?.total || 0;
  const applied = stats?.Applied || 0;
  const oa = stats?.OA || 0;
  const interview = stats?.Interview || 0;
  const offer = stats?.Offer || 0;
  const rejected = stats?.Rejected || 0;

  const submittedTotal = applied + oa + interview + offer + rejected;
  const funnelSteps = [
    { label: "Submitted", count: submittedTotal, color: statusColors.Applied },
    { label: "Reached assessment", count: oa + interview + offer, color: statusColors.OA },
    { label: "Reached interview", count: interview + offer, color: statusColors.Interview },
    { label: "Received offer", count: offer, color: statusColors.Offer }
  ];

  const pieData = STATUSES.map((s) => ({
    name: s.label,
    key: s.id,
    value: stats?.statusCounts?.[s.id] || 0,
    color: statusColors[s.id]
  })).filter((item) => item.value > 0);

  const timelineData = stats?.timeline || [];
  const rejectionRate = total > 0 ? Math.round((rejected / total) * 100) : 0;

  return (
    <div className="space-y-8 pb-10">
      <div>
        <h2
          className="font-serif-display text-[30px] sm:text-[34px] leading-[1.15] tracking-[-0.02em] font-normal"
          style={{ color: "var(--text-primary)" }}
        >
          Analytics
        </h2>
        <p className="mt-1 text-[13px]" style={{ color: "var(--text-secondary)" }}>
          Conversion rates and application pace calculated from your logged roles.
        </p>
      </div>

      {/* KPI Strip */}
      <div
        className="jt-card grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x overflow-hidden"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="p-5 sm:p-6 border-r lg:border-r-0" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Offer rate
          </p>
          <p
            className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none"
            style={{ color: "var(--status-offer)" }}
          >
            {loading ? "—" : `${stats?.offerRate || 0}%`}
          </p>
          <p className="mt-2 text-[12px]" style={{ color: "var(--text-muted)" }}>
            Offers out of total logged
          </p>
        </div>

        <div className="p-5 sm:p-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Interview rate
          </p>
          <p
            className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none"
            style={{ color: "var(--text-primary)" }}
          >
            {loading ? "—" : `${stats?.interviewRate || 0}%`}
          </p>
          <p className="mt-2 text-[12px]" style={{ color: "var(--text-muted)" }}>
            Reached interview or offer
          </p>
        </div>

        <div className="p-5 sm:p-6 border-r lg:border-r-0" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Response rate
          </p>
          <p
            className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none"
            style={{ color: "var(--text-primary)" }}
          >
            {loading ? "—" : `${stats?.responseRate || 0}%`}
          </p>
          <p className="mt-2 text-[12px]" style={{ color: "var(--text-muted)" }}>
            Any employer response
          </p>
        </div>

        <div className="p-5 sm:p-6" style={{ borderColor: "var(--border)" }}>
          <p className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
            Rejection rate
          </p>
          <p
            className="mt-2 text-[30px] font-semibold tracking-tight tabular-nums leading-none"
            style={{ color: "var(--text-primary)" }}
          >
            {loading ? "—" : `${rejectionRate}%`}
          </p>
          <p className="mt-2 text-[12px] tabular-nums" style={{ color: "var(--text-muted)" }}>
            {rejected} closed roles
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 jt-card p-6">
          <div className="flex items-start justify-between gap-3 mb-6">
            <div>
              <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
                Application pace
              </h3>
              <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                Applications logged per month over the last 6 months
              </p>
            </div>
            <span className="jt-badge badge-wishlist tabular-nums">
              {stats?.thisWeekCount || 0} this week
            </span>
          </div>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--chart-grid)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: "var(--border)" }}
                />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border)",
                    borderRadius: "8px",
                    color: "var(--text-primary)",
                    fontSize: "12px",
                    boxShadow: "var(--shadow-md)"
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="applications"
                  name="Applications"
                  stroke={accentColor}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#analyticsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 jt-card p-6 flex flex-col">
          <div>
            <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
              Current mix
            </h3>
            <p className="text-[12px] mt-0.5" style={{ color: "var(--text-muted)" }}>
              Share of applications by stage
            </p>
          </div>

          <div className="h-52 relative my-4">
            {pieData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[13px]" style={{ color: "var(--text-muted)" }}>
                No data yet
              </div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.key} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-surface)",
                        borderColor: "var(--border)",
                        borderRadius: "8px",
                        color: "var(--text-primary)",
                        fontSize: "12px",
                        boxShadow: "var(--shadow-md)"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[22px] font-semibold tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
                    {total}
                  </span>
                  <span className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>
                    total
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="mt-auto pt-4 border-t space-y-2" style={{ borderColor: "var(--border)" }}>
            {pieData.map((item) => (
              <div key={item.key} className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-2" style={{ color: "var(--text-secondary)" }}>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Funnel */}
      <div className="jt-card p-6">
        <h3 className="text-[14px] font-semibold" style={{ color: "var(--text-primary)" }}>
          Conversion funnel
        </h3>
        <p className="text-[12px] mt-0.5 mb-6" style={{ color: "var(--text-muted)" }}>
          How applications progress from submission to offer
        </p>

        <div className="space-y-4 max-w-3xl">
          {funnelSteps.map((step) => {
            const pct = submittedTotal > 0 ? Math.round((step.count / submittedTotal) * 100) : 0;
            return (
              <div key={step.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span style={{ color: "var(--text-secondary)" }}>{step.label}</span>
                  <span className="tabular-nums font-medium" style={{ color: "var(--text-primary)" }}>
                    {step.count}{" "}
                    <span className="font-normal" style={{ color: "var(--text-muted)" }}>
                      ({pct}%)
                    </span>
                  </span>
                </div>
                <div
                  className="h-2.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: "var(--bg-subtle)" }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${step.count > 0 ? Math.max(2, pct) : 0}%`,
                      backgroundColor: step.color
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
