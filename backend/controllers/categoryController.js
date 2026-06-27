const Category = require('../models/Category');
const mongoose = require('mongoose');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private (requires authentication)
exports.getAllCategories = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([
        { _id: "000000000000000000000201", name: "Electronics" },
        { _id: "000000000000000000000202", name: "Books" },
        { _id: "000000000000000000000203", name: "Fashion" }
      ]);
    }
    const categories = await Category.find({});
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error while fetching categories' });
  }
};
