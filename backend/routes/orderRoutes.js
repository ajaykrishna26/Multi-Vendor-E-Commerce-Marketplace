const express = require("express");
const router = express.Router();
const orderCtrl = require("../controllers/orderController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/", orderCtrl.createOrder);
router.get("/", orderCtrl.getOrders);

module.exports = router;
