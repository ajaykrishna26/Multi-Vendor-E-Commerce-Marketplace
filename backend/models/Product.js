const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    price: { type: Number, required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: "Store" },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    images: [
      {
        url: String,
        public_id: String
      }
    ],
    stock: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
