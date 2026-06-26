const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Private (requires authentication)
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({});
    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error while fetching categories' });
  }
};
