const mongoose = require("mongoose");

const donationSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true },
    festivalYear: { type: Number, required: true },
    donorName: { type: String, required: true, trim: true },
    donorPhone: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    paymentMethod: { type: String, enum: ["cash", "upi"], required: true },
    upiReference: { type: String, trim: true, uppercase: true, unique: true, sparse: true },
    collectedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

donationSchema.index({ createdAt: -1 });
donationSchema.index({ collectedBy: 1, createdAt: -1 });

module.exports = mongoose.model("Donation", donationSchema);