require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Store = require('../models/Store');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/multivendor';

async function clearAll() {
  await Promise.all([
    User.deleteMany({}),
    Store.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Wishlist.deleteMany({}),
    Order.deleteMany({})
  ]);
}

const connectDB = require('../config/db');

async function seed() {
  // Use existing connection if available, otherwise use the app's connectDB which
  // will attempt the primary Mongo then fall back to an in-memory instance.
  if (mongoose.connection.readyState !== 1) {
    const result = await connectDB();
    if (result && result.inMemory) {
      console.log('Connected to in-memory Mongo for seeding');
    } else {
      console.log('Connected to Mongo for seeding');
    }
  } else {
    console.log('Using existing Mongo connection for seeding');
  }

  await clearAll();
  console.log('Cleared existing data');

  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: passwordHash, role: 'admin' });
  const vendor = await User.create({ name: 'Vendor', email: 'vendor@example.com', password: passwordHash, role: 'vendor' });
  await User.create({ name: 'New Vendor', email: 'newvendor@example.com', password: passwordHash, role: 'vendor' });
  const customer = await User.create({ name: 'Customer', email: 'customer@example.com', password: passwordHash, role: 'customer' });

  const store = await Store.create({ name: "Vendor's Store", owner: vendor._id });

  const cat1 = await Category.create({ name: 'Electronics' });
  const cat2 = await Category.create({ name: 'Books' });
  const cat3 = await Category.create({ name: 'Fashion' });

  const p1 = await Product.create({ name: 'Wireless Headphones', description: 'Noise-cancelling', price: 99.99, store: store._id, category: cat1._id, stock: 50 });
  const p2 = await Product.create({ name: 'Programming Book', description: 'Learn JS', price: 29.99, store: store._id, category: cat2._id, stock: 120 });
  await Product.create({ name: 'Denim Jacket', description: 'Classic blue denim jacket', price: 59.99, store: store._id, category: cat3._id, stock: 35 });

  await Cart.create({ user: customer._id, items: [{ product: p2._id, quantity: 1 }] });

  await Wishlist.create({ user: customer._id, products: [p1._id] });

  await Order.create({ user: customer._id, items: [{ product: p2._id, quantity: 1 }], total: 29.99 });

  console.log('Seeding complete');

  // If we connected here (no existing connection prior), do not disconnect — allow caller to manage connection lifecycle.
}

module.exports = seed;

// If executed directly, run seed and exit
if (require.main === module) {
  seed().catch(err => {
    console.error('Seeding error:', err);
    process.exit(1);
  });
}
