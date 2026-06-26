const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Store = require("../models/Store");
const mongoose = require("mongoose");

exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { items, total, shippingAddress, paymentMethod, paymentStatus, transactionId } = req.body;

    if (mongoose.connection.readyState !== 1) {
      return res.status(201).json({ _id: "mock-order-" + Date.now(), user: userId, items, total, paymentStatus });
    }

    // 1. Create the order
    const order = await Order.create({ 
      user: userId, 
      items, 
      total,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentStatus || "Pending",
      transactionId
    });

    // 2. Decrement stock & handle Vendor Payouts
    for (const item of items) {
      try {
        const product = await Product.findById(item.product);
        if (product) {
          // Decrement stock
          product.stock -= item.quantity;
          await product.save();

          // If payment was successful (e.g. Card), credit the vendor's store balance
          if (order.paymentStatus === "Paid" && product.store) {
            const earnings = product.price * item.quantity;
            await Store.findByIdAndUpdate(product.store, {
              $inc: { accountBalance: earnings }
            });
          }
        }
      } catch (err) {
        console.error("Failed to process product/vendor logic:", item.product, err.message);
      }
    }

    // 3. Clear user's cart
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }

    const userId = req.user.id;
    const userRole = req.user.role;

    if (userRole === "vendor") {
      // Find the store owned by the vendor
      const store = await Store.findOne({ owner: userId });
      if (!store) {
        return res.json([]);
      }

      // Find all products belonging to this store
      const products = await Product.find({ store: store._id });
      const productIds = products.map(p => p._id.toString());

      // Find all orders containing any of these products
      const orders = await Order.find({
        "items.product": { $in: productIds }
      }).populate("user").populate("items.product");

      // Filter each order's items to only show products belonging to this vendor
      const vendorOrders = orders.map(order => {
        const orderObj = order.toObject();
        orderObj.items = orderObj.items.filter(item => 
          item.product && productIds.includes(item.product._id.toString())
        );
        return orderObj;
      });

      return res.json(vendorOrders);
    } else if (userRole === "admin") {
      // Admin sees all orders
      const orders = await Order.find().populate("user").populate("items.product");
      return res.json(orders);
    } else {
      // Customer sees their own orders
      const orders = await Order.find({ user: userId }).populate("items.product");
      return res.json(orders);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
