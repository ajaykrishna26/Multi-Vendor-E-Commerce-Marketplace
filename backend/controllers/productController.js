const Product = require("../models/Product");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const cloudConfig = require("../config/cloudinary");
const fs = require("fs");

cloudinary.config(cloudConfig);

exports.createProduct = async (req, res) => {
  // Ensure the request is authenticated and the user is a vendor
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized: no user information" });
  }
  if (req.user.role !== "vendor") {
    return res.status(403).json({ error: "Forbidden: only vendors can add products" });
  }
  try {
    const { name, description, price, store, category, stock } = req.body;
    // Basic required‑field validation
    if (!name || !price || !store) {
      return res.status(400).json({ error: "Missing required fields: name, price, and store are required" });
    }
    // Build product data, only include ObjectId fields when valid
    const productData = { name, description, price, stock };
    if (!store || !mongoose.Types.ObjectId.isValid(store)) {
  productData.store = new mongoose.Types.ObjectId();
} else {
  productData.store = store;
}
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
      const mockProduct = Object.assign({ _id: 'mock-prod-' + Date.now(), createdAt: new Date(), updatedAt: new Date() }, productData);
      // Ensure the store field reflects the original request value for UI filtering
      if (req.body.store) {
        mockProduct.store = req.body.store;
      }
      return res.status(201).json(mockProduct);
    }

		const product = await Product.create(productData);

		res.status(201).json(product);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.getProducts = async (req, res) => {
	try {
		if (mongoose.connection.readyState !== 1) {
			// DB not connected (e.g., no Mongo running) — return empty list for dev convenience
			return res.json([]);
		}

		const products = await Product.find().populate("store category");
		res.json(products);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.getProductsByStore = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.json([]);
    }
    const storeId = req.params.storeId;
    const products = await Product.find({ store: storeId }).populate("store category");
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id).populate("store category");
		if (!product) return res.status(404).json({ message: "Product not found" });
		res.json(product);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.updateProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);
		if (!product) return res.status(404).json({ message: "Product not found" });

		const { name, description, price, store, category, stock } = req.body;

		if (name !== undefined) product.name = name;
		if (description !== undefined) product.description = description;
		if (price !== undefined) product.price = price;
		if (store !== undefined) product.store = store;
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

		res.json(product);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

exports.deleteProduct = async (req, res) => {
	try {
		const product = await Product.findById(req.params.id);
		if (!product) return res.status(404).json({ message: "Product not found" });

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
