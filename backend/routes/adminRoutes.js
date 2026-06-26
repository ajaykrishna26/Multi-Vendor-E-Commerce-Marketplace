const express = require("express");
const router = express.Router();
const adminCtrl = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Secure all admin routes with auth and role (admin) middleware
router.use(authMiddleware);
router.use(roleMiddleware("admin"));

router.get("/dashboard", adminCtrl.dashboard);
router.put("/user-role", adminCtrl.updateUserRole);

module.exports = router;
