// ============================================================
// PharmaFlow – Dashboard Page
// ============================================================
import React, { useState, useEffect, useCallback } from "react";
import DashboardCards from "../components/DashboardCards";
import MedicineTable from "../components/MedicineTable";
import AddMedicine from "../components/AddMedicine";
import { medicineAPI } from "../services/api";

export default function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [toast, setToast] = useState(null);

  // ── Show toast notification ──────────────────────────────
  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── Fetch all medicines ──────────────────────────────────
  const fetchMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const data = await medicineAPI.getAll();
      setMedicines(data);
    } catch (err) {
      showToast("Failed to load medicines: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // ── Fetch dashboard stats ────────────────────────────────
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await medicineAPI.getStats();
      setStats(data);
    } catch (err) {
      console.error("Stats error:", err.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // ── On mount and refresh ─────────────────────────────────
  const refresh = useCallback(() => {
    fetchMedicines();
    fetchStats();
  }, [fetchMedicines, fetchStats]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ── Open edit modal ──────────────────────────────────────
  const handleEdit = (medicine) => {
    setEditData(medicine);
    setShowModal(true);
  };

  // ── Modal success callback ───────────────────────────────
  const handleSuccess = () => {
    setShowModal(false);
    setEditData(null);
    refresh();
    showToast(editData ? "Medicine updated!" : "Medicine added successfully!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      {/* ── Page Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Inventory Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Monitor stock levels, expiry dates, and alerts in real-time
          </p>
        </div>
        <button
          onClick={() => { setEditData(null); setShowModal(true); }}
          className="btn-primary"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Medicine
        </button>
      </div>

      {/* ── Summary Cards ── */}
      <DashboardCards stats={stats} loading={statsLoading} />

      {/* ── Expiry Warning Banner ── */}
      {stats?.expiringWithin7Days > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 flex items-start gap-3 animate-fadeIn">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">
              Expiry Warning
            </p>
            <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
              {stats.expiringWithin7Days} medicine{stats.expiringWithin7Days > 1 ? "s are" : " is"} expiring within the next 7 days. Review your inventory.
            </p>
          </div>
        </div>
      )}

      {/* ── Medicines Table ── */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            All Medicines
          </h2>
          <button
            onClick={refresh}
            className="p-2 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition-all"
            title="Refresh"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
        <MedicineTable
          medicines={medicines}
          loading={loading}
          onEdit={handleEdit}
          onRefresh={refresh}
        />
      </div>

      {/* ── Add/Edit Modal ── */}
      {showModal && (
        <AddMedicine
          editData={editData}
          onClose={() => { setShowModal(false); setEditData(null); }}
          onSuccess={handleSuccess}
        />
      )}

      {/* ── Toast Notification ── */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium animate-slideIn
          ${toast.type === "error" ? "bg-red-500" : "bg-emerald-500"}`}>
          {toast.type === "error" ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
