const Product = require("../models/Product");
const Store = require("../models/Store");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const cloudConfig = require("../config/cloudinary");
const fs = require("fs");

cloudinary.config(cloudConfig);

let mockProducts = [
  {
    _id: "000000000000000000000301",
    name: "Wireless Headphones",
    description: "Noise-cancelling, over-ear premium headphones with 40h battery life.",
    price: 99.99,
    stock: 50,
    store: "000000000000000000000101",
    category: "000000000000000000000201",
    images: [{ url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80" }],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: "000000000000000000000302",
    name: "Programming Book",
    description: "Learn JavaScript, React, and Node.js with real-world examples.",
    price: 29.99,
    stock: 120,
    store: "000000000000000000000101",
    category: "000000000000000000000202",
    images: [{ url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80" }],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const getUserId = (user) => user?._id || user?.id;

const idsMatch = (left, right) => {
  if (!left || !right) return false;
  return left.toString() === right.toString();
};

const storeBelongsToUser = (store, user) => {
  const owner = store?.owner;
  const ownerId = owner && typeof owner === "object" ? owner._id : owner;
  return idsMatch(ownerId, getUserId(user)) || (owner?.email && owner.email === user?.email);
};

const findStoreForOwnership = async (storeId) => {
  const rawStore = await Store.findById(storeId);
  if (!rawStore) return null;
  const populatedStore = await Store.findById(storeId).populate("owner");
  return { rawStore, populatedStore };
};

const storeOwnershipMatchesUser = (storePair, user) => {
  if (!storePair) return false;
  return storeBelongsToUser(storePair.rawStore, user) || storeBelongsToUser(storePair.populatedStore, user);
};

const assertCanAccessStore = async (storeId, user) => {
  if (user?.role === "admin") return;
  if (!mongoose.Types.ObjectId.isValid(storeId)) {
    throw Object.assign(new Error("Selected store was not found"), { status: 404 });
  }
  const storePair = await findStoreForOwnership(storeId);
  if (!storePair) {
    throw Object.assign(new Error("Selected store was not found"), { status: 404 });
  }
  if (!storeOwnershipMatchesUser(storePair, user)) {
    throw Object.assign(new Error("You can only view products from your own store"), { status: 403 });
  }
};

const resolveProductStore = async ({ requestedStoreId, user }) => {
  const isAdmin = user?.role === "admin";
  const userId = getUserId(user);

  if (mongoose.connection.readyState !== 1) {
    return requestedStoreId && mongoose.Types.ObjectId.isValid(requestedStoreId)
      ? requestedStoreId
      : "000000000000000000000101";
  }

  if (requestedStoreId && mongoose.Types.ObjectId.isValid(requestedStoreId)) {
    const requestedStorePair = await findStoreForOwnership(requestedStoreId);
    if (!requestedStorePair) {
      throw Object.assign(new Error("Selected store was not found"), { status: 404 });
    }
    if (!isAdmin && !storeOwnershipMatchesUser(requestedStorePair, user)) {
      throw Object.assign(new Error("You can only add products to your own store"), { status: 403 });
    }
    return requestedStorePair.rawStore._id;
  }

  if (!isAdmin && userId) {
    const ownedStore = await Store.findOne({ owner: userId });
    if (ownedStore) return ownedStore._id;
  }

  if (isAdmin) {
    const firstStore = await Store.findOne().sort({ createdAt: 1 });
    if (firstStore) return firstStore._id;
  }

  throw Object.assign(new Error("A vendor store is required before adding products"), { status: 400 });
};

exports.createProduct = async (req, res) => {
  // Ensure the request is authenticated and the user can manage products.
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized: no user information" });
  }
  if (req.user.role !== "vendor" && req.user.role !== "admin") {
    return res.status(403).json({ error: "Forbidden: only vendors or admins can add products" });
  }
  try {
    const { name, description, price, store, category, stock } = req.body;
    // Basic required‑field validation
    if (!name || !price) {
      return res.status(400).json({ error: "Missing required fields: name and price are required" });
    }
    // Build product data, only include ObjectId fields when valid
    const resolvedStoreId = await resolveProductStore({ requestedStoreId: store, user: req.user });
    const productData = { name, description, price, stock, store: resolvedStoreId };
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      productData.category = category;
    }

		if (req.file) {
			try {
				if (!cloudConfig.cloud_name || !cloudConfig.api_key || !cloudConfig.api_secret) {
					throw new Error("Cloudinary not configured");
				}
				const uploadRes = await cloudinary.uploader.upload(req.file.path, {
					folder: "products"
				});

				productData.images = [
					{
						url: uploadRes.secure_url,
						public_id: uploadRes.public_id
					}
				];

				// remove local file
				fs.unlink(req.file.path, () => {});
			} catch (cloudErr) {
				console.warn("Cloudinary upload failed/skipped, using local file:", cloudErr.message);
				const host = req.get("host") || "localhost:5000";
				const protocol = req.protocol || "http";
				const fileName = req.file.filename;
				productData.images = [
					{
						url: `${protocol}://${host}/uploads/${fileName}`,
						public_id: `local-${fileName}`
					}
				];
			}
		}

    if (mongoose.connection.readyState !== 1) {
      // In dev mode without DB, return mock product preserving the provided store ID
      const mockProduct = Object.assign({ _id: new mongoose.Types.ObjectId().toString(), createdAt: new Date(), updatedAt: new Date() }, productData);
      mockProducts.push(mockProduct);
      return res.status(201).json(mockProduct);
    }

		const product = await Product.create(productData);
    const populatedProduct = await product.populate("store category");

		res.status(201).json(populatedProduct);
	} catch (error) {
		res.status(error.status || 500).json({ error: error.message });
	}
};

exports.getProducts = async (req, res) => {
	try {
		if (mongoose.connection.readyState !== 1) {
			return res.json(mockProducts);
		}

		const products = await Product.find().populate("store category");
		res.json(products);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.getProductsByStore = async (req, res) => {
  try {
    const storeId = req.params.storeId;

    if (mongoose.connection.readyState !== 1) {
      const ownsMockStore = storeId === "000000000000000000000102" || req.user?.role === "admin";
      if (!ownsMockStore) {
        return res.status(403).json({ message: "You can only view products from your own store" });
      }
      const filtered = mockProducts.filter(p => {
        const pStoreId = (p.store && typeof p.store === "object") ? p.store._id : p.store;
        return pStoreId === storeId;
      });
      return res.json(filtered);
    }

    await assertCanAccessStore(storeId, req.user);
    const products = await Product.find({ store: storeId }).populate("store category");
    res.json(products);
  } catch (error) {
    res.status(error.status || 500).json({ error: error.message });
  }
};

exports.getProduct = async (req, res) => {
	try {
		if (mongoose.connection.readyState !== 1) {
			const product = mockProducts.find(p => p._id === req.params.id);
			if (!product) return res.status(404).json({ message: "Product not found" });
			return res.json(product);
		}
		const product = await Product.findById(req.params.id).populate("store category");
		if (!product) return res.status(404).json({ message: "Product not found" });
		res.json(product);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.updateProduct = async (req, res) => {
	try {
		if (mongoose.connection.readyState !== 1) {
			const index = mockProducts.findIndex(p => p._id === req.params.id);
			if (index === -1) return res.status(404).json({ message: "Product not found" });
			const existing = mockProducts[index];
			const updated = {
				...existing,
				name: req.body.name !== undefined ? req.body.name : existing.name,
				description: req.body.description !== undefined ? req.body.description : existing.description,
				price: req.body.price !== undefined ? parseFloat(req.body.price) : existing.price,
				stock: req.body.stock !== undefined ? parseInt(req.body.stock) : existing.stock,
				updatedAt: new Date()
			};
			mockProducts[index] = updated;
			return res.json(updated);
		}
		const product = await Product.findById(req.params.id);
		if (!product) return res.json({ message: "Product already deleted" });
    if (req.user?.role !== "admin") {
      const existingStorePair = await findStoreForOwnership(product.store);
      if (!storeOwnershipMatchesUser(existingStorePair, req.user)) {
        return res.status(403).json({ message: "You can only update products from your own store" });
      }
    }

		const { name, description, price, store, category, stock } = req.body;

		if (name !== undefined) product.name = name;
		if (description !== undefined) product.description = description;
		if (price !== undefined) product.price = price;
		if (store !== undefined) {
      product.store = await resolveProductStore({ requestedStoreId: store, user: req.user });
    }
		if (category !== undefined) product.category = category;
		if (stock !== undefined) product.stock = stock;

		if (req.file) {
			try {
				if (!cloudConfig.cloud_name || !cloudConfig.api_key || !cloudConfig.api_secret) {
					throw new Error("Cloudinary not configured");
				}
				// upload new image
				const uploadRes = await cloudinary.uploader.upload(req.file.path, { folder: "products" });

				// delete previous image from Cloudinary if exists
				if (product.images && product.images.length) {
					for (const img of product.images) {
						if (img.public_id && !img.public_id.startsWith("local-")) {
							try {
								await cloudinary.uploader.destroy(img.public_id);
							} catch (e) {
								// continue
							}
						}
					}
				}

				product.images = [
					{
						url: uploadRes.secure_url,
						public_id: uploadRes.public_id
					}
				];

				fs.unlink(req.file.path, () => {});
			} catch (cloudErr) {
				console.warn("Cloudinary upload failed/skipped, using local file:", cloudErr.message);
				const host = req.get("host") || "localhost:5000";
				const protocol = req.protocol || "http";
				const fileName = req.file.filename;
				product.images = [
					{
						url: `${protocol}://${host}/uploads/${fileName}`,
						public_id: `local-${fileName}`
					}
				];
			}
		}

		await product.save();

    const populatedProduct = await product.populate("store category");
		res.json(populatedProduct);
	} catch (error) {
		res.status(error.status || 500).json({ error: error.message });
	}
};

exports.deleteProduct = async (req, res) => {
	try {
		if (mongoose.connection.readyState !== 1) {
			mockProducts = mockProducts.filter(p => p._id !== req.params.id);
			return res.json({ message: "Product deleted" });
		}
		const product = await Product.findById(req.params.id);
		if (!product) return res.status(404).json({ message: "Product not found" });
    if (req.user?.role !== "admin") {
      const existingStorePair = await findStoreForOwnership(product.store);
      if (!storeOwnershipMatchesUser(existingStorePair, req.user)) {
        return res.status(403).json({ message: "You can only delete products from your own store" });
      }
    }

		if (product.images && product.images.length) {
			for (const img of product.images) {
				if (img.public_id) {
					try {
						await cloudinary.uploader.destroy(img.public_id);
					} catch (e) {
						// ignore
					}
				}
			}
		}

		await Product.deleteOne({ _id: product._id });

		res.json({ message: "Product deleted" });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};
