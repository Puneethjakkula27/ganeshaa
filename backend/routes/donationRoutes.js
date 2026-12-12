const express = require("express");
const { createDonation, listDonations } = require("../controllers/donationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Any logged-in Super Admin or Admin can use these
router.use(protect);

router.post("/", createDonation);
router.get("/", listDonations);

module.exports = router;