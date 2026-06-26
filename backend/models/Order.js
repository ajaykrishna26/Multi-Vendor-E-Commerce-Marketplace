const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      quantity: { type: Number, default: 1 }
    }
  ],
  total: { type: Number },
  shippingAddress: {
    address: { type: String },
    city: { type: String },
    zip: { type: String },
    phone: { type: String }
  },
  paymentMethod: { type: String, enum: ["cod", "card"], default: "cod" },
  paymentStatus: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
  orderStatus: { type: String, enum: ["Confirmed", "Shipped", "Delivered", "Cancelled"], default: "Confirmed" },
  transactionId: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
