const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    accountBalance: { type: Number, default: 0 },
    payoutDetails: {
      bankName: { type: String, default: "" },
      accountNumber: { type: String, default: "" },
      routingNumber: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Store", storeSchema);
