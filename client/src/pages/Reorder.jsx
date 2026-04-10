// ============================================================
// PharmaFlow – Reorder Page
// Auto-generated list of medicines needing reorder
// ============================================================
import React, { useState, useEffect, useCallback } from "react";
import { medicineAPI } from "../services/api";
import { getStatus, getBadgeClass, getExpiryLabel, getDaysUntilExpiry } from "../utils/status";

export default function Reorder() {
  const [reorderList, setReorderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReorderList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await medicineAPI.getReorderList();
      setReorderList(data);
    } catch (err) {
      setError("Failed to load reorder list: " + err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReorderList();
  }, [fetchReorderList]);

  // ── Export CSV ───────────────────────────────────────────
  const exportCSV = () => {
    const headers = ["Medicine", "Category", "Qty", "Threshold", "Status", "Expiry", "Supplier", "Reason"];
    const rows = reorderList.map((m) => {
      const status = getStatus(m);
      const reasons = [];
      if (status === "Expired") reasons.push("Expired");
      if (m.quantity <= 5) reasons.push("Critical stock");
      else if (m.quantity <= m.threshold) reasons.push("Below threshold");
      return [
        m.name, m.category, m.quantity, m.threshold,
        status,
        new Date(m.expiryDate).toLocaleDateString(),
        m.supplier || "—",
        reasons.join(", "),
      ];
    });
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pharmaflow-reorder-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Group by reason ──────────────────────────────────────
  const groups = reorderList.reduce(
    (acc, m) => {
      const status = getStatus(m);
      if (status === "Expired") acc.expired.push(m);
      else if (m.quantity <= 5) acc.critical.push(m);
      else acc.low.push(m);
      return acc;
    },
    { expired: [], critical: [], low: [] }
  );

  const groupConfig = [
    {
      key: "expired",
      label: "Expired",
      description: "These medicines have passed their expiry date and must be replaced.",
      color: "border-red-200 dark:border-red-800",
      headerBg: "bg-red-50 dark:bg-red-900/20",
      headerText: "text-red-700 dark:text-red-400",
      iconBg: "bg-red-100 dark:bg-red-900/40",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      ),
    },
    {
      key: "critical",
      label: "Critical Stock",
      description: "Quantity ≤ 5 units. Immediate restocking required.",
      color: "border-orange-200 dark:border-orange-800",
      headerBg: "bg-orange-50 dark:bg-orange-900/20",
      headerText: "text-orange-700 dark:text-orange-400",
      iconBg: "bg-orange-100 dark:bg-orange-900/40",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600 dark:text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
    {
      key: "low",
      label: "Low Stock",
      description: "Quantity at or below reorder threshold. Plan to restock soon.",
      color: "border-amber-200 dark:border-amber-800",
      headerBg: "bg-amber-50 dark:bg-amber-900/20",
      headerText: "text-amber-700 dark:text-amber-400",
      iconBg: "bg-amber-100 dark:bg-amber-900/40",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-600 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Reorder List
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Auto-generated list of medicines requiring restocking or replacement
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchReorderList} className="btn-secondary">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
          {reorderList.length > 0 && (
            <button onClick={exportCSV} className="btn-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export CSV
            </button>
          )}
        </div>
      </div>

      {/* ── Summary Strip ── */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4 animate-fadeIn">
          {[
            { label: "Expired", count: groups.expired.length, color: "text-red-600 dark:text-red-400", bg: "bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800" },
            { label: "Critical", count: groups.critical.length, color: "text-orange-600 dark:text-orange-400", bg: "bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-800" },
            { label: "Low Stock", count: groups.low.length, color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800" },
          ].map((item) => (
            <div key={item.label} className={`rounded-2xl border p-4 ${item.bg}`}>
              <p className={`text-3xl font-bold tabular-nums ${item.color}`}>{item.count}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {/* ── Loading skeletons ── */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 w-32 rounded bg-slate-200 dark:bg-slate-700 mb-4" />
              <div className="space-y-3">
                {[1, 2].map((j) => (
                  <div key={j} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-700/50" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : reorderList.length === 0 ? (
        /* Empty state */
        <div className="card flex flex-col items-center gap-3 py-20 text-center animate-fadeIn">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-base font-bold text-slate-700 dark:text-slate-200">All stocked up!</p>
            <p className="text-sm text-slate-400 mt-1">No medicines require reordering at this time.</p>
          </div>
        </div>
      ) : (
        /* ── Grouped sections ── */
        <div className="space-y-6">
          {groupConfig.map(({ key, label, description, color, headerBg, headerText, iconBg, icon }) => {
            const items = groups[key];
            if (items.length === 0) return null;
            return (
              <div key={key} className={`rounded-2xl border overflow-hidden animate-fadeIn ${color}`}>
                {/* Section Header */}
                <div className={`flex items-center gap-3 px-5 py-4 ${headerBg}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg}`}>{icon}</div>
                  <div>
                    <h2 className={`text-sm font-bold ${headerText}`}>
                      {label} <span className="font-mono">({items.length})</span>
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
                  </div>
                </div>

                {/* Medicines */}
                <div className="divide-y divide-slate-100 dark:divide-slate-700/50 bg-white dark:bg-slate-800">
                  {items.map((m) => {
                    const status = getStatus(m);
                    const days = getDaysUntilExpiry(m.expiryDate);
                    const suggestedQty = Math.max(m.threshold * 2, 20);
                    return (
                      <div key={m._id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{m.name}</span>
                            <span className={getBadgeClass(status)}>{status}</span>
                            {days >= 0 && days <= 7 && (
                              <span className="badge bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                ⚠ {days}d left
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-4 mt-1.5 flex-wrap">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-medium">Category:</span> {m.category}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-medium">Qty:</span>{" "}
                              <span className={m.quantity <= 5 ? "text-red-600 font-bold" : ""}>{m.quantity}</span>
                              {" / Threshold: "}{m.threshold}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-medium">Expiry:</span> {getExpiryLabel(m.expiryDate)}
                            </span>
                            {m.supplier && (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                <span className="font-medium">Supplier:</span> {m.supplier}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Suggested reorder qty */}
                        <div className="shrink-0 text-right">
                          <p className="text-xs text-slate-400 dark:text-slate-500">Suggested order</p>
                          <p className="text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                            {suggestedQty} <span className="text-xs font-normal text-slate-400">units</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
