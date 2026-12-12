const express = require("express");
const {
  createSettlement,
  listSettlements,
  summary,
  confirmSettlement,
  rejectSettlement,
} = require("../controllers/settlementController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/summary", summary);
router.get("/", listSettlements);
router.post("/", createSettlement);
router.patch("/:id/confirm", confirmSettlement);
router.patch("/:id/reject", rejectSettlement);

module.exports = router;