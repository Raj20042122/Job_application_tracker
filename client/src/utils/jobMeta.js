export const STATUSES = [
  { id: "Wishlist", label: "Wishlist", short: "Wishlist", badgeClass: "badge-wishlist", color: "#475569" },
  { id: "Applied", label: "Applied", short: "Applied", badgeClass: "badge-applied", color: "#1D4ED8" },
  { id: "OA", label: "Assessment", short: "OA", badgeClass: "badge-oa", color: "#0E7490" },
  { id: "Interview", label: "Interviewing", short: "Interview", badgeClass: "badge-interview", color: "#B45309" },
  { id: "Offer", label: "Offer", short: "Offer", badgeClass: "badge-offer", color: "#047857" },
  { id: "Rejected", label: "Rejected", short: "Rejected", badgeClass: "badge-rejected", color: "#BE123C" }
];

export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export const STATUS_COLORS = {
  Wishlist: "#475569",
  Applied: "#1D4ED8",
  OA: "#0E7490",
  Interview: "#B45309",
  Offer: "#047857",
  Rejected: "#BE123C"
};

export function getStatusMeta(status) {
  return STATUS_MAP[status] || STATUS_MAP.Applied;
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

const MONOGRAM_PALETTES = [
  { bg: "#EEF2FF", fg: "#1E40AF" },
  { bg: "#ECFEFF", fg: "#0E7490" },
  { bg: "#ECFDF5", fg: "#047857" },
  { bg: "#FFFBEB", fg: "#B45309" },
  { bg: "#F1F5F9", fg: "#334155" },
  { bg: "#FFF1F2", fg: "#BE123C" }
];

export function getCompanyMonogramStyle(company) {
  if (!company) return MONOGRAM_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < company.length; i++) {
    hash = company.charCodeAt(i) + ((hash << 5) - hash);
  }
  return MONOGRAM_PALETTES[Math.abs(hash) % MONOGRAM_PALETTES.length];
}
