// ============================================================
// PharmaFlow – Medicine Model
// ============================================================
const mongoose = require("mongoose");

const MedicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
    },
    threshold: {
      type: Number,
      required: [true, "Reorder threshold is required"],
      min: [1, "Threshold must be at least 1"],
    },
    expiryDate: {
      type: Date,
      required: [true, "Expiry date is required"],
    },
    supplier: {
      type: String,
      trim: true,
      default: "",
    },
    batchNumber: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

// ── Virtual: computed status ─────────────────────────────────
MedicineSchema.virtual("status").get(function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(this.expiryDate);
  expiry.setHours(0, 0, 0, 0);

  if (expiry < today) return "Expired";
  if (this.quantity <= 5) return "Critical";
  if (this.quantity <= this.threshold) return "Low";
  return "In Stock";
});

// ── Virtual: days until expiry ───────────────────────────────
MedicineSchema.virtual("daysUntilExpiry").get(function () {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(this.expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diff = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  return diff;
});

// Include virtuals when converting to JSON
MedicineSchema.set("toJSON", { virtuals: true });
MedicineSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Medicine", MedicineSchema);
