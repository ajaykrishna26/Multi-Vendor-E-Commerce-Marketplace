const express = require("express");
const router = express.Router();
const cartCtrl = require("../controllers/cartController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get("/", cartCtrl.getCart);
router.put("/", cartCtrl.updateCart);

module.exports = router;
