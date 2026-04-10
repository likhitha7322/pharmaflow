// ============================================================
// PharmaFlow – Add / Edit Medicine Modal
// ============================================================
import React, { useState, useEffect } from "react";
import { medicineAPI } from "../services/api";
import { CATEGORY_OPTIONS } from "../utils/status";

const initialForm = {
  name: "",
  category: "",
  quantity: "",
  threshold: "",
  expiryDate: "",
  supplier: "",
  batchNumber: "",
  location: "",
};

export default function AddMedicine({ onClose, onSuccess, editData }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // ── Populate form when editing ───────────────────────────
  useEffect(() => {
    if (editData) {
      setForm({
        name: editData.name || "",
        category: editData.category || "",
        quantity: editData.quantity ?? "",
        threshold: editData.threshold ?? "",
        expiryDate: editData.expiryDate
          ? new Date(editData.expiryDate).toISOString().split("T")[0]
          : "",
        supplier: editData.supplier || "",
        batchNumber: editData.batchNumber || "",
        location: editData.location || "",
      });
    }
  }, [editData]);

  // ── Handle field changes ─────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  };

  // ── Client-side validation ───────────────────────────────
  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Medicine name is required";
    if (!form.category) newErrors.category = "Category is required";
    if (form.quantity === "" || isNaN(form.quantity) || Number(form.quantity) < 0)
      newErrors.quantity = "Valid quantity required";
    if (form.threshold === "" || isNaN(form.threshold) || Number(form.threshold) < 1)
      newErrors.threshold = "Threshold must be ≥ 1";
    if (!form.expiryDate) newErrors.expiryDate = "Expiry date is required";
    return newErrors;
  };

  // ── Submit handler ───────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      ...form,
      quantity: Number(form.quantity),
      threshold: Number(form.threshold),
    };

    setLoading(true);
    try {
      if (editData) {
        await medicineAPI.update(editData._id, payload);
      } else {
        await medicineAPI.create(payload);
      }
      onSuccess();
    } catch (err) {
      setApiError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Modal */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slideIn">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {editData ? "Edit Medicine" : "Add New Medicine"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {editData ? "Update medicine details" : "Fill in the details to add a new medicine"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* API error banner */}
          {apiError && (
            <div className="rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
              {apiError}
            </div>
          )}

          {/* Row 1: Name + Category */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Medicine Name *</label>
              <input
                className={`input ${errors.name ? "border-red-400 focus:ring-red-400" : ""}`}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Amoxicillin 500mg"
              />
              {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="label">Category *</label>
              <select
                className={`input ${errors.category ? "border-red-400 focus:ring-red-400" : ""}`}
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <p className="text-xs text-red-500 mt-1">{errors.category}</p>}
            </div>
          </div>

          {/* Row 2: Quantity + Threshold */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Quantity *</label>
              <input
                className={`input ${errors.quantity ? "border-red-400 focus:ring-red-400" : ""}`}
                name="quantity"
                type="number"
                min="0"
                value={form.quantity}
                onChange={handleChange}
                placeholder="0"
              />
              {errors.quantity && <p className="text-xs text-red-500 mt-1">{errors.quantity}</p>}
            </div>
            <div>
              <label className="label">Reorder Threshold *</label>
              <input
                className={`input ${errors.threshold ? "border-red-400 focus:ring-red-400" : ""}`}
                name="threshold"
                type="number"
                min="1"
                value={form.threshold}
                onChange={handleChange}
                placeholder="10"
              />
              {errors.threshold && <p className="text-xs text-red-500 mt-1">{errors.threshold}</p>}
            </div>
          </div>

          {/* Expiry Date */}
          <div>
            <label className="label">Expiry Date *</label>
            <input
              className={`input ${errors.expiryDate ? "border-red-400 focus:ring-red-400" : ""}`}
              name="expiryDate"
              type="date"
              value={form.expiryDate}
              onChange={handleChange}
            />
            {errors.expiryDate && <p className="text-xs text-red-500 mt-1">{errors.expiryDate}</p>}
          </div>

          {/* Optional Fields */}
          <div className="border-t border-slate-100 dark:border-slate-700 pt-4">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">
              Optional Details
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Supplier</label>
                <input className="input" name="supplier" value={form.supplier} onChange={handleChange} placeholder="Supplier name" />
              </div>
              <div>
                <label className="label">Batch Number</label>
                <input className="input" name="batchNumber" value={form.batchNumber} onChange={handleChange} placeholder="e.g. BT-2024-001" />
              </div>
            </div>
            <div className="mt-4">
              <label className="label">Storage Location</label>
              <input className="input" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Shelf A3, Cold Storage" />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary min-w-[120px] justify-center">
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                  Saving…
                </>
              ) : editData ? "Update" : "Add Medicine"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
