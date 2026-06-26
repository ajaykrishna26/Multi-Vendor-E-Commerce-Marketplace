const express = require("express");
const router = express.Router();
const storeCtrl = require("../controllers/storeController");

router.post("/", storeCtrl.createStore);
router.get("/", storeCtrl.getStores);
router.put("/payout", storeCtrl.updatePayoutDetails);

module.exports = router;
