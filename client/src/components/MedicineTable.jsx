// ============================================================
// PharmaFlow – Medicine Table Component
// ============================================================
import React, { useState, useMemo } from "react";
import {
  getStatus,
  getBadgeClass,
  getDotClass,
  getExpiryLabel,
  getDaysUntilExpiry,
  STATUS_OPTIONS,
} from "../utils/status";
import { medicineAPI } from "../services/api";

function SortIcon({ active, dir }) {
  return (
    <span className={`ml-1 inline-block transition-opacity ${active ? "opacity-100" : "opacity-30"}`}>
      {active && dir === "desc" ? "↓" : "↑"}
    </span>
  );
}

export default function MedicineTable({ medicines, loading, onEdit, onRefresh }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [deleting, setDeleting] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // ── Derived category list from data ─────────────────────
  const categories = useMemo(() => {
    const cats = [...new Set(medicines.map((m) => m.category))].sort();
    return ["All", ...cats];
  }, [medicines]);

  // ── Filter + sort ────────────────────────────────────────
  const filtered = useMemo(() => {
    return medicines
      .filter((m) => {
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          (m.batchNumber || "").toLowerCase().includes(q) ||
          (m.supplier || "").toLowerCase().includes(q);

        const status = getStatus(m);
        const matchStatus = statusFilter === "All" || status === statusFilter;
        const matchCat = categoryFilter === "All" || m.category === categoryFilter;
        return matchSearch && matchStatus && matchCat;
      })
      .sort((a, b) => {
        let aVal = a[sortKey];
        let bVal = b[sortKey];
        if (sortKey === "status") { aVal = getStatus(a); bVal = getStatus(b); }
        if (sortKey === "expiryDate") {
          aVal = new Date(a.expiryDate);
          bVal = new Date(b.expiryDate);
        }
        if (aVal < bVal) return sortDir === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDir === "asc" ? 1 : -1;
        return 0;
      });
  }, [medicines, search, statusFilter, categoryFilter, sortKey, sortDir]);

  // ── Sort toggle ──────────────────────────────────────────
  const handleSort = (key) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  // ── Delete ───────────────────────────────────────────────
  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await medicineAPI.remove(id);
      onRefresh();
    } catch (err) {
      alert("Failed to delete: " + err.message);
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  // ── Export CSV ───────────────────────────────────────────
  const exportCSV = () => {
    const headers = ["Name", "Category", "Quantity", "Threshold", "Expiry Date", "Status", "Supplier", "Batch", "Location"];
    const rows = filtered.map((m) => [
      m.name,
      m.category,
      m.quantity,
      m.threshold,
      new Date(m.expiryDate).toLocaleDateString(),
      getStatus(m),
      m.supplier || "",
      m.batchNumber || "",
      m.location || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pharmaflow-inventory-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cols = [
    { key: "name", label: "Medicine" },
    { key: "category", label: "Category" },
    { key: "quantity", label: "Qty" },
    { key: "threshold", label: "Threshold" },
    { key: "expiryDate", label: "Expiry" },
    { key: "status", label: "Status" },
  ];

  return (
    <div className="card !p-0 overflow-hidden">
      {/* ── Toolbar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-700">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />
          </svg>
          <input
            className="input pl-9"
            placeholder="Search by name, category, batch…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Status filter */}
        <select className="input w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {STATUS_OPTIONS.map((s) => <option key={s}>{s}</option>)}
        </select>

        {/* Category filter */}
        <select className="input w-auto" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>

        {/* CSV Export */}
        <button onClick={exportCSV} className="btn-secondary shrink-0">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50/80 dark:bg-slate-800/50">
            <tr>
              {cols.map((col) => (
                <th
                  key={col.key}
                  className="table-header cursor-pointer select-none hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
                  onClick={() => handleSort(col.key)}
                >
                  {col.label}
                  <SortIcon active={sortKey === col.key} dir={sortDir} />
                </th>
              ))}
              <th className="table-header">Supplier</th>
              <th className="table-header text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="table-row">
                  {Array.from({ length: 8 }).map((_, j) => (
                    <td key={j} className="table-cell">
                      <div className="h-4 rounded bg-slate-200/60 dark:bg-slate-600/40 animate-pulse" style={{ width: `${60 + Math.random() * 40}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-16 text-center text-slate-400 dark:text-slate-500 text-sm">
                  <div className="flex flex-col items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>No medicines found</span>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((m) => {
                const status = getStatus(m);
                const days = getDaysUntilExpiry(m.expiryDate);
                const isExpiringSoon = days >= 0 && days <= 7;
                return (
                  <tr key={m._id} className="table-row">
                    {/* Name */}
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${getDotClass(status)} ${
                            status === "Critical" ? "pulse-dot" : ""
                          }`}
                        />
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {m.name}
                        </span>
                      </div>
                      {m.batchNumber && (
                        <p className="text-xs text-slate-400 font-mono ml-4 mt-0.5">{m.batchNumber}</p>
                      )}
                    </td>
                    {/* Category */}
                    <td className="table-cell">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-xs text-slate-600 dark:text-slate-300 font-medium">
                        {m.category}
                      </span>
                    </td>
                    {/* Quantity */}
                    <td className="table-cell">
                      <span className={`font-semibold tabular-nums ${m.quantity <= 5 ? "text-red-600 dark:text-red-400" : m.quantity <= m.threshold ? "text-amber-600 dark:text-amber-400" : "text-slate-700 dark:text-slate-300"}`}>
                        {m.quantity}
                      </span>
                    </td>
                    {/* Threshold */}
                    <td className="table-cell text-slate-500 dark:text-slate-400 tabular-nums">
                      {m.threshold}
                    </td>
                    {/* Expiry */}
                    <td className="table-cell">
                      <span className={`text-sm ${isExpiringSoon ? "text-amber-600 dark:text-amber-400 font-semibold" : days < 0 ? "text-red-600 dark:text-red-400 font-semibold" : "text-slate-600 dark:text-slate-400"}`}>
                        {getExpiryLabel(m.expiryDate)}
                      </span>
                    </td>
                    {/* Status */}
                    <td className="table-cell">
                      <span className={getBadgeClass(status)}>{status}</span>
                    </td>
                    {/* Supplier */}
                    <td className="table-cell text-slate-500 dark:text-slate-400 text-xs">
                      {m.supplier || "—"}
                    </td>
                    {/* Actions */}
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEdit(m)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-all"
                          title="Edit"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        {confirmDelete === m._id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(m._id)}
                              disabled={deleting === m._id}
                              className="px-2 py-1 rounded-lg text-xs font-semibold bg-red-500 text-white hover:bg-red-600 transition-all"
                            >
                              {deleting === m._id ? "…" : "Yes"}
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              className="px-2 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300 transition-all"
                            >
                              No
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(m._id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-all"
                            title="Delete"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer count */}
      {!loading && (
        <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400">
          Showing <span className="font-semibold text-slate-600 dark:text-slate-300">{filtered.length}</span> of{" "}
          <span className="font-semibold text-slate-600 dark:text-slate-300">{medicines.length}</span> medicines
        </div>
      )}
    </div>
  );
}
