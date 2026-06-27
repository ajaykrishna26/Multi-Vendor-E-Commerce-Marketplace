const User = require("../models/User");
const Product = require("../models/Product");
const Store = require("../models/Store");
const Order = require("../models/Order");
const mongoose = require("mongoose");

exports.dashboard = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json({
        stats: { users: 3, products: 2, stores: 1, orders: 1, revenue: 29.99 },
        users: [
          { _id: "000000000000000000000003", name: "Admin", email: "admin@example.com", role: "admin" },
          { _id: "000000000000000000000002", name: "Vendor", email: "vendor@example.com", role: "vendor" },
          { _id: "000000000000000000000001", name: "Customer", email: "customer@example.com", role: "customer" }
        ]
      });
    }

    const [userCount, productCount, storeCount, orderCount, allOrders, allUsers] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Store.countDocuments(),
      Order.countDocuments(),
      Order.find(),
      User.find().select("-password")
    ]);

    const totalRevenue = allOrders.reduce((sum, order) => sum + (order.total || 0), 0);

    res.json({
      stats: {
        users: userCount,
        products: productCount,
        stores: storeCount,
        orders: orderCount,
        revenue: parseFloat(totalRevenue.toFixed(2))
      },
      users: allUsers
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Also let's add a route/controller method for admin to update user roles
exports.updateUserRole = async (req, res) => {
  try {
    const { userId, role } = req.body;

    if (!["admin", "vendor", "customer"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.json({ message: "Role updated (mock)", user: { _id: userId, role } });
    }

    const user = await User.findByIdAndUpdate(userId, { role }, { new: true }).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User role updated successfully", user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
