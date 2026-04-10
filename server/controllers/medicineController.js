// ============================================================
// PharmaFlow – Medicine Controller
// ============================================================
const Medicine = require("../models/Medicine");

// ── GET /api/medicines ───────────────────────────────────────
// Returns all medicines; supports ?search=&category=&status=
const getAllMedicines = async (req, res) => {
  try {
    const { search, category, status } = req.query;

    // Build base query
    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { batchNumber: { $regex: search, $options: "i" } },
      ];
    }
    if (category) query.category = { $regex: category, $options: "i" };

    const medicines = await Medicine.find(query).sort({ createdAt: -1 });

    // Apply status filter in memory (status is a virtual field)
    let filtered = medicines;
    if (status && status !== "All") {
      filtered = medicines.filter((m) => m.status === status);
    }

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch medicines", error: err.message });
  }
};

// ── GET /api/medicines/:id ───────────────────────────────────
const getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch medicine", error: err.message });
  }
};

// ── POST /api/medicines ──────────────────────────────────────
const createMedicine = async (req, res) => {
  try {
    const medicine = new Medicine(req.body);
    const saved = await medicine.save();
    res.status(201).json(saved);
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    res.status(500).json({ message: "Failed to create medicine", error: err.message });
  }
};

// ── PUT /api/medicines/:id ───────────────────────────────────
const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (err) {
    if (err.name === "ValidationError") {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ message: "Validation failed", errors });
    }
    res.status(500).json({ message: "Failed to update medicine", error: err.message });
  }
};

// ── DELETE /api/medicines/:id ────────────────────────────────
const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndDelete(req.params.id);
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete medicine", error: err.message });
  }
};

// ── GET /api/medicines/stats/summary ────────────────────────
// Returns dashboard summary counts
const getStats = async (req, res) => {
  try {
    const all = await Medicine.find({});
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = {
      total: all.length,
      expired: 0,
      critical: 0,
      low: 0,
      inStock: 0,
      expiringWithin7Days: 0,
    };

    all.forEach((m) => {
      const expiry = new Date(m.expiryDate);
      expiry.setHours(0, 0, 0, 0);
      const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

      if (expiry < today) {
        stats.expired++;
      } else if (m.quantity <= 5) {
        stats.critical++;
      } else if (m.quantity <= m.threshold) {
        stats.low++;
      } else {
        stats.inStock++;
      }

      if (daysLeft >= 0 && daysLeft <= 7) stats.expiringWithin7Days++;
    });

    res.json(stats);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stats", error: err.message });
  }
};

// ── GET /api/medicines/reorder/list ─────────────────────────
// Returns medicines that need reordering
const getReorderList = async (req, res) => {
  try {
    const all = await Medicine.find({});
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reorderList = all.filter((m) => {
      const expiry = new Date(m.expiryDate);
      expiry.setHours(0, 0, 0, 0);
      const isExpired = expiry < today;
      const isCritical = m.quantity <= 5;
      const isLow = m.quantity <= m.threshold;
      return isExpired || isCritical || isLow;
    });

    res.json(reorderList);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reorder list", error: err.message });
  }
};

module.exports = {
  getAllMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getStats,
  getReorderList,
};
