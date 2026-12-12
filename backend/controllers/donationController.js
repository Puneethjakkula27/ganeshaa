const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const Counter = require("../models/Counter");

// Get the next receipt number, e.g. GU2026-0001
const nextReceiptNumber = async (year) => {
  const counter = await Counter.findOneAndUpdate(
    { _id: "receipt-" + year },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return "GU" + year + "-" + String(counter.seq).padStart(4, "0");
};

// Make text safe to use inside a search pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.createDonation = async (req, res) => {
  try {
    const { donorName, donorPhone, amount, paymentMethod, upiReference } = req.body;

    if (!donorName || !String(donorName).trim()) {
      return res.status(400).json({ message: "Donor name is required" });
    }
    if (!/^\d{10}$/.test(String(donorPhone || "").trim())) {
      return res.status(400).json({ message: "Donor phone must be 10 digits" });
    }

    const rupees = Number(amount);
    if (!Number.isInteger(rupees) || rupees < 1 || rupees > 10000000) {
      return res.status(400).json({ message: "Amount must be a whole number of rupees" });
    }

    if (!["cash", "upi"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Payment method must be cash or upi" });
    }
    if (paymentMethod === "upi" && !String(upiReference || "").trim()) {
      return res.status(400).json({ message: "UPI reference number is required" });
    }

    const year = new Date().getFullYear();
    const receiptNumber = await nextReceiptNumber(year);

    const donation = await Donation.create({
      receiptNumber,
      festivalYear: year,
      donorName: String(donorName).trim(),
      donorPhone: String(donorPhone).trim(),
      amount: rupees,
      paymentMethod,
      upiReference: paymentMethod === "upi" ? String(upiReference).trim() : undefined,
      collectedBy: req.user._id,
    });

    res.status(201).json(donation);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This UPI reference was already recorded" });
    }
    console.error("CREATE DONATION ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listDonations = async (req, res) => {
  try {
    const { search, method, collectedBy, from, to } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);

    const filter = {};

    if (search && String(search).trim()) {
      const pattern = new RegExp(escapeRegex(String(search).trim()), "i");
      filter.$or = [
        { donorName: pattern },
        { donorPhone: pattern },
        { receiptNumber: pattern },
      ];
    }
    if (["cash", "upi"].includes(method)) {
      filter.paymentMethod = method;
    }
    if (collectedBy && mongoose.isValidObjectId(collectedBy)) {
      filter.collectedBy = collectedBy;
    }
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from + "T00:00:00+05:30");
      if (to) filter.createdAt.$lte = new Date(to + "T23:59:59.999+05:30");
    }

    const total = await Donation.countDocuments(filter);
    const donations = await Donation.find(filter)
      .populate("collectedBy", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ donations, total, page, pages: Math.ceil(total / limit) });
  } catch (error) {
    console.error("LIST DONATIONS ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getDonation = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Donation not found" });
    }
    const donation = await Donation.findById(req.params.id).populate("collectedBy", "name");
    if (!donation) {
      return res.status(404).json({ message: "Donation not found" });
    }
    res.json(donation);
  } catch (error) {
    console.error("GET DONATION ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};