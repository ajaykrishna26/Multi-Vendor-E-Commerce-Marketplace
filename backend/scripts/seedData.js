// backend/scripts/seedData.js
// Run with: node backend/scripts/seedData.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Store = require('../models/Store');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/multivendor');
    console.log('✅ Connected to MongoDB');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Store.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);

    // Create users with hashed passwords
    const hash = await bcrypt.hash('password123', 10);
    const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: hash, role: 'admin' });
    const vendor = await User.create({ name: 'Vendor', email: 'vendor@example.com', password: hash, role: 'vendor' });
    await User.create({ name: 'New Vendor', email: 'newvendor@example.com', password: hash, role: 'vendor' });
    const customer = await User.create({ name: 'Customer', email: 'customer@example.com', password: hash, role: 'customer' });

    // Vendor store
    const store = await Store.create({ name: "Vendor's Store", owner: vendor._id, description: 'Demo store for vendor' });

    const electronics = await Category.create({ name: 'Electronics' });
    const books = await Category.create({ name: 'Books' });
    const fashion = await Category.create({ name: 'Fashion' });

    // Sample products linked to the store
    const products = await Product.insertMany([
      { name: 'Sample Product 1', description: 'First demo product', price: 19.99, stock: 50, store: store._id, category: electronics._id },
      { name: 'Sample Product 2', description: 'Second demo product', price: 29.99, stock: 30, store: store._id, category: books._id },
      { name: 'Denim Jacket', description: 'Fashion demo product', price: 59.99, stock: 35, store: store._id, category: fashion._id },
    ]);

    // Create an order for the customer
    await Order.create({
      user: customer._id,
      items: [{ product: products[0]._id, quantity: 2, price: products[0].price }],
      total: products[0].price * 2,
      status: 'Processing',
    });

    console.log('🛠️ Seed data inserted');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
