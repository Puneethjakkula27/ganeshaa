const mongoose = require("mongoose");
const Donation = require("../models/Donation");
const Settlement = require("../models/Settlement");
const User = require("../models/User");

// How much one person collected, and how much of it is confirmed or pending
const moneyFor = async (adminId, year) => {
  const [donated] = await Donation.aggregate([
    { $match: { collectedBy: adminId, festivalYear: year } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const settled = await Settlement.aggregate([
    { $match: { admin: adminId, festivalYear: year, status: { $in: ["confirmed", "pending"] } } },
    { $group: { _id: "$status", total: { $sum: "$amount" } } },
  ]);

  const collected = donated ? donated.total : 0;
  const confirmed = settled.find((s) => s._id === "confirmed")?.total || 0;
  const pending = settled.find((s) => s._id === "pending")?.total || 0;
  return { collected, confirmed, pending, held: collected - confirmed };
};

// Admin records a handover (status: pending)
exports.createSettlement = async (req, res) => {
  try {
    const { amount, method, reference, note } = req.body;

    const rupees = Number(amount);
    if (!Number.isInteger(rupees) || rupees < 1) {
      return res.status(400).json({ message: "Amount must be a whole number of rupees" });
    }
    if (!["cash", "upi", "bank"].includes(method)) {
      return res.status(400).json({ message: "Method must be cash, upi or bank" });
    }

    const year = new Date().getFullYear();
    const money = await moneyFor(req.user._id, year);
    const free = money.held - money.pending;

    if (rupees > free) {
      return res.status(400).json({
        message: "You can hand over at most Rs. " + free + " right now",
      });
    }

    const settlement = await Settlement.create({
      admin: req.user._id,
      festivalYear: year,
      amount: rupees,
      method,
      reference: reference ? String(reference).trim() : undefined,
      note: note ? String(note).trim() : undefined,
    });

    res.status(201).json(settlement);
  } catch (error) {
    console.error("CREATE SETTLEMENT ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Super Admin sees all handovers. An Admin sees only their own.
exports.listSettlements = async (req, res) => {
  try {
    const filter = req.user.role === "superadmin" ? {} : { admin: req.user._id };
    if (["pending", "confirmed", "rejected"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const settlements = await Settlement.find(filter)
      .populate("admin", "name")
      .populate("confirmedBy", "name")
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(settlements);
  } catch (error) {
    console.error("LIST SETTLEMENTS ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Who collected how much, how much was handed over, how much is still held
exports.summary = async (req, res) => {
  try {
    const year = new Date().getFullYear();
    const people =
      req.user.role === "superadmin"
        ? await User.find().select("name role isActive").sort({ name: 1 })
        : [req.user];

    const rows = [];
    for (const person of people) {
      const money = await moneyFor(person._id, year);
      rows.push({
        admin: { _id: person._id, name: person.name, role: person.role, isActive: person.isActive },
        ...money,
      });
    }

    res.json(rows);
  } catch (error) {
    console.error("SUMMARY ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

// Check whether this person may decide on this settlement
const canDecide = (settlement, maker, user) => {
  if (String(settlement.admin) === String(user._id)) {
    return "You cannot decide on your own handover";
  }
  if (maker.role !== "superadmin" && user.role !== "superadmin") {
    return "Only the Super Admin can decide on an Admin's handover";
  }
  return null;
};

const decide = async (req, res, newStatus) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Bad settlement id" });
    }
    const settlement = await Settlement.findById(req.params.id);
    if (!settlement) {
      return res.status(404).json({ message: "Handover not found" });
    }
    if (settlement.status !== "pending") {
      return res.status(400).json({ message: "This handover was already decided" });
    }

    const maker = await User.findById(settlement.admin);
    const problem = canDecide(settlement, maker, req.user);
    if (problem) {
      return res.status(403).json({ message: problem });
    }

    const changes = { status: newStatus, confirmedBy: req.user._id, decidedAt: new Date() };
    if (newStatus === "rejected") {
      const reason = String(req.body.reason || "").trim();
      if (!reason) {
        return res.status(400).json({ message: "Please give a reason" });
      }
      changes.rejectReason = reason;
    }

    // The status: "pending" condition stops two people deciding at the same moment
    const updated = await Settlement.findOneAndUpdate(
      { _id: settlement._id, status: "pending" },
      changes,
      { new: true }
    );
    if (!updated) {
      return res.status(400).json({ message: "This handover was already decided" });
    }

    res.json(updated);
  } catch (error) {
    console.error("DECIDE SETTLEMENT ERROR:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

exports.confirmSettlement = (req, res) => decide(req, res, "confirmed");
exports.rejectSettlement = (req, res) => decide(req, res, "rejected");