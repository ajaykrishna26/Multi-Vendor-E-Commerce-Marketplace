const Wishlist = require("../models/Wishlist");
const mongoose = require("mongoose");

exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user?.id;
    // If user not set, return empty wishlist
    if (!userId) {
      return res.json({ products: [] });
    }
    // Mock user shortcut
    if (userId && (userId.startsWith('mock-') || userId.startsWith('0000000000000000000000'))) {
      return res.json({ products: [] });
    }
    if (mongoose.connection.readyState !== 1) {
      return res.json({ products: [] });
    }

    let wishlist = await Wishlist.findOne({ user: userId }).populate('products');
    if (!wishlist) {
      wishlist = await Wishlist.create({ user: userId, products: [] });
    }
    res.json(wishlist);
  } catch (error) {
    console.error('getWishlist error:', error);
    res.json({ products: [] });
  }
};

exports.updateWishlist = async (req, res) => {
  try {
    const userId = req.user?.id;
    // If user missing, respond with empty list
    if (!userId) {
      return res.json({ products: [] });
    }
    // Mock shortcut
    if (userId && (userId.startsWith('mock-') || userId.startsWith('0000000000000000000000'))) {
      return res.json({ products: [] });
    }
    const { products } = req.body; // array of product IDs

    if (mongoose.connection.readyState !== 1) {
      return res.json({ products: products || [] });
    }

    let wishlist = await Wishlist.findOne({ user: userId });
    if (!wishlist) {
      wishlist = new Wishlist({ user: userId });
    }

    // Validate product IDs
    const safeProducts = (products || [])
      .filter(id => mongoose.Types.ObjectId.isValid(id))
      .map(id => new mongoose.Types.ObjectId(id));
    wishlist.products = safeProducts;
    await wishlist.save();

    // Populate safely
    let updatedWishlist;
    try {
      updatedWishlist = await Wishlist.findById(wishlist._id).populate('products');
    } catch (popErr) {
      console.warn('Populate failed (likely due to mock IDs):', popErr.message);
      updatedWishlist = await Wishlist.findById(wishlist._id);
    }
    res.json(updatedWishlist);
  } catch (error) {
    console.error('updateWishlist error:', error);
    res.json({ products: [] });
  }
};
