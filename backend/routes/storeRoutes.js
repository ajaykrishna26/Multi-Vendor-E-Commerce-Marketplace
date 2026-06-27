const express = require("express");
const router = express.Router();
const storeCtrl = require("../controllers/storeController");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/", authMiddleware, roleMiddleware("vendor"), storeCtrl.createStore);
router.get("/my", authMiddleware, roleMiddleware("vendor"), storeCtrl.getMyStore);
router.get("/", storeCtrl.getStores);
router.put("/payout", authMiddleware, roleMiddleware("vendor"), storeCtrl.updatePayoutDetails);

module.exports = router;
