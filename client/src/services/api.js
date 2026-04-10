// ============================================================
// PharmaFlow – API Service
// Centralizes all Axios calls to the backend REST API
// ============================================================
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor (add auth token if needed) ───────────
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// ── Response interceptor ─────────────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Network error";
    return Promise.reject(new Error(message));
  }
);

// ── Medicine endpoints ───────────────────────────────────────
export const medicineAPI = {
  /** Fetch all medicines with optional filters */
  getAll: (params = {}) => api.get("/medicines", { params }),

  /** Fetch single medicine by ID */
  getById: (id) => api.get(`/medicines/${id}`),

  /** Create a new medicine */
  create: (data) => api.post("/medicines", data),

  /** Update an existing medicine */
  update: (id, data) => api.put(`/medicines/${id}`, data),

  /** Delete a medicine */
  remove: (id) => api.delete(`/medicines/${id}`),

  /** Get dashboard stats summary */
  getStats: () => api.get("/medicines/stats/summary"),

  /** Get reorder list */
  getReorderList: () => api.get("/medicines/reorder/list"),
};

export default api;
