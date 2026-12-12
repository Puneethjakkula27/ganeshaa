const express = require("express");
const { createAdmin, listUsers, setActive } = require("../controllers/userController");
const { protect, allowRoles } = require("../middleware/authMiddleware");

const router = express.Router();

// Every route below needs: logged in AND Super Admin
router.use(protect, allowRoles("superadmin"));

router.post("/", createAdmin);
router.get("/", listUsers);
router.patch("/:id/active", setActive);

module.exports = router;