export const STATUSES = [
  { id: "Wishlist", label: "Wishlist", short: "Wishlist", badgeClass: "badge-wishlist", colorVar: "var(--status-wishlist)" },
  { id: "Applied", label: "Applied", short: "Applied", badgeClass: "badge-applied", colorVar: "var(--status-applied)" },
  { id: "OA", label: "Assessment", short: "OA", badgeClass: "badge-oa", colorVar: "var(--status-oa)" },
  { id: "Interview", label: "Interviewing", short: "Interview", badgeClass: "badge-interview", colorVar: "var(--status-interview)" },
  { id: "Offer", label: "Offer", short: "Offer", badgeClass: "badge-offer", colorVar: "var(--status-offer)" },
  { id: "Rejected", label: "Rejected", short: "Rejected", badgeClass: "badge-rejected", colorVar: "var(--status-rejected)" }
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export function getStatusMeta(status) {
  return STATUS_MAP[status] || STATUS_MAP.Applied;
}

export function getStatusColors(isDark) {
  if (isDark) {
    return {
      Wishlist: "#A7AFB9",
      Applied: "#7BA8E4",
      OA: "#BA96D9",
      Interview: "#DFAC5E",
      Offer: "#5FBE94",
      Rejected: "#E07C7C"
    };
  }
  return {
    Wishlist: "#5B6370",
    Applied: "#255799",
    OA: "#6A418C",
    Interview: "#985D0E",
    Offer: "#1B6B4A",
    Rejected: "#A63636"
  };
}

export function getInitials(name, fallback = "—") {
  if (!name || typeof name !== "string") return fallback;
  const cleaned = name.trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/);
  if (parts.length > 1) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export function formatDate(dateStr, options) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(
    undefined,
    options || { month: "short", day: "numeric", year: "numeric" }
  );
}

export function formatShortDate(dateStr) {
  return formatDate(dateStr, { month: "short", day: "numeric" });
}

export function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatRelativeDay(days) {
  if (days === null || days === undefined) return "";
  if (days < 0) return `${Math.abs(days)}d ago`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days}d`;
}

export function safeUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

// Deterministic muted avatar tint per company name
const MONOGRAM_PALETTES = [
  { bg: "#ECEAE3", fg: "#46423A" },
  { bg: "#E7EFEA", fg: "#25503F" },
  { bg: "#E8EEF5", fg: "#2B4A73" },
  { bg: "#F2EAE4", fg: "#6B432C" },
  { bg: "#EFEAF3", fg: "#523A69" },
  { bg: "#F4ECE4", fg: "#704B1F" }
];

const MONOGRAM_PALETTES_DARK = [
  { bg: "#292723", fg: "#D5D0C6" },
  { bg: "#1E2C27", fg: "#8FD1B6" },
  { bg: "#1E2733", fg: "#96BCE8" },
  { bg: "#2F241E", fg: "#E0AE90" },
  { bg: "#292231", fg: "#C9A8E3" },
  { bg: "#2E271E", fg: "#E0BE86" }
];

export function getCompanyMonogramStyle(company, isDark = false) {
  const list = isDark ? MONOGRAM_PALETTES_DARK : MONOGRAM_PALETTES;
  if (!company) return list[0];
  let hash = 0;
  for (let i = 0; i < company.length; i++) {
    hash = company.charCodeAt(i) + ((hash << 5) - hash);
  }
  return list[Math.abs(hash) % list.length];
}
