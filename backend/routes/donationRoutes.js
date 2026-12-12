const express = require("express");
const { createDonation, listDonations, getDonation } = require("../controllers/donationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createDonation);
router.get("/", listDonations);
router.get("/:id", getDonation);

module.exports = router;