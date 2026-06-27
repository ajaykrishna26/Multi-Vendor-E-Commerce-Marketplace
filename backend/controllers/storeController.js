const Store = require("../models/Store");
const mongoose = require("mongoose");

let mockStores = [
  {
    _id: "000000000000000000000101",
    name: "Vendor's Store",
    owner: "000000000000000000000001",
    accountBalance: 1250.50,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "000000000000000000000102",
    name: "Vendor's Store",
    owner: "000000000000000000000002",
    accountBalance: 1250.50,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const getUserId = (user) => user?._id || user?.id;

const ownerMatchesUser = (owner, user) => {
  const ownerId = owner && typeof owner === "object" ? owner._id : owner;
  return ownerId?.toString() === getUserId(user)?.toString() || owner?.email === user?.email;
};

exports.createStore = async (req, res) => {
  try {
    const { name } = req.body;
    const owner = req.user?._id || req.user?.id;
    // Validate required fields
    if (!name || !owner) {
      return res.status(400).json({ error: "Missing required fields: name and authenticated owner" });
    }
    // Fallback when DB connection is not ready or owner is mock
    if (!mongoose.Types.ObjectId.isValid(owner) || mongoose.connection.readyState !== 1) {
      const existingStore = mockStores.find(s => ownerMatchesUser(s.owner, req.user));
      if (existingStore) {
        return res.status(409).json({ error: "This vendor already has a registered store" });
      }
      const mockStore = {
        _id: new mongoose.Types.ObjectId().toString(),
        name,
        owner,
        accountBalance: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockStores.push(mockStore);
      return res.status(201).json(mockStore);
    }

    const existingStore = await Store.findOne({ owner });
    if (existingStore) {
      return res.status(409).json({ error: "This vendor already has a registered store" });
    }

    // Normal creation path
    const store = await Store.create({ name, owner });
    res.status(201).json(store);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getStores = async (req, res) => {
  try {
    // Fallback when DB connection is not ready (in‑memory fallback)
    if (mongoose.connection.readyState !== 1) {
      return res.json(mockStores);
    }
    // Normal path – fetch stores from DB
    const stores = await Store.find().populate("owner");
    res.json(stores);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyStore = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (mongoose.connection.readyState !== 1) {
      const store = mockStores.find(s => ownerMatchesUser(s.owner, req.user));
      if (!store) return res.status(404).json({ message: "Store not found" });
      return res.json(store);
    }

    const userId = getUserId(req.user);
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(404).json({ message: "Store not found" });
    }
    const store = await Store.findOne({ owner: userId }).populate("owner");

    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    res.json(store);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updatePayoutDetails = async (req, res) => {
  try {
    const { storeId, payoutDetails } = req.body;
    
    if (mongoose.connection.readyState !== 1) {
      return res.status(200).json({ message: "Simulated payout update success" });
    }

    const store = await Store.findById(storeId);
    if (!store) return res.status(404).json({ error: "Store not found" });
    if (req.user?.role !== "admin" && store.owner.toString() !== (req.user?._id || req.user?.id)?.toString()) {
      return res.status(403).json({ error: "You can only update payout details for your own store" });
    }

    store.payoutDetails = payoutDetails;
    await store.save();

    res.json(store);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
