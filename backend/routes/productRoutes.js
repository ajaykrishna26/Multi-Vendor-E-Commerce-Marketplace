const express = require("express");
const router = express.Router();
const productCtrl = require("../controllers/productController");
const upload = require("../middleware/uploadMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Protect routes that modify data – only authenticated vendors can create/update/delete
router.post("/", authMiddleware, roleMiddleware("vendor"), upload.single("image"), productCtrl.createProduct);
router.get("/", productCtrl.getProducts);
router.get("/store/:storeId", authMiddleware, roleMiddleware("vendor"), productCtrl.getProductsByStore);
router.get("/:id", productCtrl.getProduct);
router.put("/:id", authMiddleware, roleMiddleware("vendor"), upload.single("image"), productCtrl.updateProduct);
router.delete("/:id", authMiddleware, roleMiddleware("vendor"), productCtrl.deleteProduct);

module.exports = router;
