const Cart = require("../models/Cart");
const mongoose = require("mongoose");

exports.getCart = async (req, res) => {
  try {
    const userId = req.user?.id;
    // If user not set (e.g., auth middleware misbehaving), return empty cart
    if (!userId) {
      return res.json({ items: [] });
    }
    // Mock user shortcut
    if (userId && (userId.startsWith('mock-') || userId.startsWith('0000000000000000000000'))) {
      return res.json({ items: [] });
    }
    if (mongoose.connection.readyState !== 1) {
      // Mock cart when DB is unavailable
      return res.json({ items: [] });
    }

    let cart = await Cart.findOne({ user: userId }).populate('items.product');
    if (!cart) {
      cart = await Cart.create({ user: userId, items: [] });
    }
    res.json(cart);
  } catch (error) {
    console.error('getCart error:', error);
    res.json({ items: [] });
  }
};

exports.updateCart = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body; // Expects array of { product, quantity }

    if (mongoose.connection.readyState !== 1) {
      return res.json({ items: items || [] });
    }

    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
      cart = new Cart({ user: userId });
    }

    cart.items = items;
    await cart.save();

    const updatedCart = await Cart.findById(cart._id).populate("items.product");
    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
