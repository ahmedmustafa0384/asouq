const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    client: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    totalAmount: { type: Number, required: true },
    market: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Market",
      required: true,
    },
    representative: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Representative",
    },
    approved: { type: Boolean, default: false },
    notes: { type: String },
  },
  {
    timestamps: true,
  },
);

orderSchema.index({ market: 1, approved: 1 });
orderSchema.index({ representative: 1, approved: 1 });
orderSchema.index({ approved: 1 });

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
