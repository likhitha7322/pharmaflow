// ============================================================
// PharmaFlow – Dashboard Summary Cards
// ============================================================
import React from "react";

const cards = [
  {
    key: "total",
    label: "Total Medicines",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
      </svg>
    ),
    color: "from-brand-500 to-brand-600",
    bg: "bg-brand-50 dark:bg-brand-900/20",
    text: "text-brand-700 dark:text-brand-300",
    iconBg: "bg-brand-500",
  },
  {
    key: "inStock",
    label: "In Stock",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: "from-emerald-500 to-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-700 dark:text-emerald-300",
    iconBg: "bg-emerald-500",
  },
  {
    key: "low",
    label: "Low Stock",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    ),
    color: "from-amber-500 to-amber-600",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-700 dark:text-amber-300",
    iconBg: "bg-amber-500",
  },
  {
    key: "critical",
    label: "Critical",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    color: "from-orange-500 to-orange-600",
    bg: "bg-orange-50 dark:bg-orange-900/20",
    text: "text-orange-700 dark:text-orange-300",
    iconBg: "bg-orange-500",
  },
  {
    key: "expired",
    label: "Expired",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
    color: "from-red-500 to-red-600",
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-300",
    iconBg: "bg-red-500",
  },
  {
    key: "expiringWithin7Days",
    label: "Expiring ≤7 Days",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: "from-rose-500 to-rose-600",
    bg: "bg-rose-50 dark:bg-rose-900/20",
    text: "text-rose-700 dark:text-rose-300",
    iconBg: "bg-rose-500",
  },
];

export default function DashboardCards({ stats, loading }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, i) => (
        <div
          key={card.key}
          className={`card flex flex-col gap-3 animate-fadeIn ${card.bg}`}
          style={{ animationDelay: `${i * 50}ms` }}
        >
          {/* Icon */}
          <div className={`w-9 h-9 rounded-xl ${card.iconBg} text-white flex items-center justify-center shadow-sm`}>
            {card.icon}
          </div>

          {/* Value */}
          {loading ? (
            <div className="h-8 w-12 rounded-lg bg-slate-200/60 dark:bg-slate-600/40 animate-pulse" />
          ) : (
            <div className={`text-2xl font-bold ${card.text} tabular-nums`}>
              {stats?.[card.key] ?? 0}
            </div>
          )}

          {/* Label */}
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
} 