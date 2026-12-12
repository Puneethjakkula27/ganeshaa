const mongoose = require("mongoose");

const settlementSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    festivalYear: { type: Number, required: true },
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: ["cash", "upi", "bank"], required: true },
    reference: { type: String, trim: true },
    note: { type: String, trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "rejected"],
      default: "pending",
    },
    confirmedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    decidedAt: { type: Date },
    rejectReason: { type: String, trim: true },
  },
  { timestamps: true }
);

settlementSchema.index({ admin: 1, status: 1 });

module.exports = mongoose.model("Settlement", settlementSchema);