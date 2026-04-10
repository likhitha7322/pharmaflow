// ============================================================
// PharmaFlow – Status Utility
// Centralises all status/badge logic for medicines
// ============================================================

/**
 * Compute status from quantity, threshold, and expiryDate.
 * Mirrors the server-side virtual for client-side use.
 */
export const getStatus = (medicine) => {
  const { quantity, threshold, expiryDate } = medicine;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);

  if (expiry < today) return "Expired";
  if (quantity <= 5) return "Critical";
  if (quantity <= threshold) return "Low";
  return "In Stock";
};

/**
 * Returns days until expiry (negative if already expired).
 */
export const getDaysUntilExpiry = (expiryDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
};

/**
 * Returns the Tailwind badge class for a given status string.
 */
export const getBadgeClass = (status) => {
  const map = {
    "In Stock": "badge badge-instock",
    Low: "badge badge-low",
    Critical: "badge badge-critical",
    Expired: "badge badge-expired",
  };
  return map[status] || "badge bg-slate-100 text-slate-600";
};

/**
 * Returns a coloured dot indicator class for a status.
 */
export const getDotClass = (status) => {
  const map = {
    "In Stock": "bg-emerald-500",
    Low: "bg-amber-400",
    Critical: "bg-orange-500",
    Expired: "bg-red-500",
  };
  return map[status] || "bg-slate-400";
};

/**
 * Returns a human-readable expiry label.
 */
export const getExpiryLabel = (expiryDate) => {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return "Expires today!";
  if (days === 1) return "Expires tomorrow";
  if (days <= 7) return `Expires in ${days}d ⚠`;
  return new Date(expiryDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/** All available status options for filter dropdowns. */
export const STATUS_OPTIONS = ["All", "In Stock", "Low", "Critical", "Expired"];

/** All available category options (common pharma categories). */
export const CATEGORY_OPTIONS = [
  "Antibiotic",
  "Analgesic",
  "Antiviral",
  "Antifungal",
  "Antiseptic",
  "Cardiovascular",
  "Diabetes",
  "Vitamins & Supplements",
  "Gastrointestinal",
  "Respiratory",
  "Dermatology",
  "Neurology",
  "Oncology",
  "Ophthalmology",
  "Other",
];
