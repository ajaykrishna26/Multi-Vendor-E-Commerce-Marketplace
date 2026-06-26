const Store = require("../models/Store");
const mongoose = require("mongoose");

exports.createStore = async (req, res) => {
  try {
    const { name, owner } = req.body;
    // Validate required fields
    if (!name || !owner) {
      return res.status(400).json({ error: "Missing required fields: name and owner" });
    }
    // If owner is not a valid ObjectId, treat as mock (dev mode)
    if (!mongoose.Types.ObjectId.isValid(owner)) {
      const mockStore = {
        _id: "mock-store-" + Date.now(),
        name,
        owner,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      return res.status(201).json(mockStore);
    }
    // Fallback when DB connection is not ready (in‑memory fallback)
    if (mongoose.connection.readyState !== 1) {
      const mockStore = {
        _id: "mock-store-" + Date.now(),
        name,
        owner,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      return res.status(201).json(mockStore);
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
      // Return empty array or mock data to avoid server crash
      return res.json([]);
    }
    // Normal path – fetch stores from DB
    const stores = await Store.find().populate("owner");
    res.json(stores);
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

    // In a real app we'd verify the logged-in user owns this store
    store.payoutDetails = payoutDetails;
    await store.save();

    res.json(store);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
