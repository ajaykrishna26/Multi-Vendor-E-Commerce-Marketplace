const express = require("express");
const router = express.Router();
const categoryCtrl = require("../controllers/categoryController");

// Public route to get all categories
router.get("/", categoryCtrl.getAllCategories);

module.exports = router;
