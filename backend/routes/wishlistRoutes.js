const express = require("express");
const router = express.Router();
const wishlistCtrl = require("../controllers/wishlistController");
const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.get("/", wishlistCtrl.getWishlist);
router.put("/", wishlistCtrl.updateWishlist);

module.exports = router;
