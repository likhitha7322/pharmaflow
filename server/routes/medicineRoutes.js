// ============================================================
// PharmaFlow – Medicine Routes
// ============================================================
const express = require("express");
const router = express.Router();
const {
  getAllMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getStats,
  getReorderList,
} = require("../controllers/medicineController");

// ── Special routes (must come before /:id) ───────────────────
router.get("/stats/summary", getStats);
router.get("/reorder/list", getReorderList);

// ── CRUD routes ──────────────────────────────────────────────
router.get("/", getAllMedicines);
router.get("/:id", getMedicineById);
router.post("/", createMedicine);
router.put("/:id", updateMedicine);
router.delete("/:id", deleteMedicine);

module.exports = router;
