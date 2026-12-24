const Order = require("../model/orderModel");
const Product = require("../model/productModel");
const Market = require("../model/marketModel");
const User = require("../model/userModel");
const { isValidObjectId, isPositiveNumber } = require("../utils/validation");

const createOrder = async ({ user, body }) => {
  const { productId, note, phone, address, quantity } = body;

  if (!isValidObjectId(productId)) {
    throw { status: 400, message: "Invalid product ID" };
  }
  if (!isPositiveNumber(quantity)) {
    throw { status: 400, message: "Quantity must be a positive number" };
  }
  if (!phone || !address) {
    throw { status: 400, message: "Phone and address are required" };
  }

  const product = await Product.findById(productId, ["market", "price", "title"]);
  if (!product) {
    throw { status: 404, message: "Product not found" };
  }

  let custmer = "null";
  let representative = null;

  if (user.role === "representative" || user.role === "manger" || user.role === "admin") {
    custmer = body.client;
    representative = user.id;
  }
  if (user.role === "user") {
    const userDoc = await User.findById(user.id, ["name"]);
    custmer = userDoc ? userDoc.name : "null";
  }

  const totalAmount = product.price * quantity;

  const newOrder = new Order({
    client: custmer,
    product: productId,
    totalAmount,
    market: product.market,
    notes: note,
    phone,
    address,
    quantity,
    approved: false,
    ...(representative && { representative }),
  });

  await newOrder.save();
  return newOrder;
};

const approveOrder = async ({ user, orderId }) => {
  if (!isValidObjectId(orderId)) {
    throw { status: 400, message: "Invalid order ID" };
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw { status: 404, message: "Order not found" };
  }

  if (
    user.role !== "admin" &&
    user.role !== "manger" &&
    order.market.toString() !== user.id
  ) {
    throw { status: 403, message: "Not authorized to approve this order" };
  }

  const updated = await Order.findByIdAndUpdate(orderId, { approved: true }, { new: true });
  return updated;
};

const deleteOrder = async ({ user, orderId }) => {
  if (!isValidObjectId(orderId)) {
    throw { status: 400, message: "Invalid order ID" };
  }

  const order = await Order.findById(orderId);
  if (!order) {
    throw { status: 404, message: "Order not found" };
  }

  if (
    user.role !== "admin" &&
    user.role !== "manger" &&
    order.market.toString() !== user.id
  ) {
    throw { status: 403, message: "Not authorized to delete this order" };
  }

  await Order.findByIdAndDelete(orderId);
  return { message: "Order deleted successfully" };
};

module.exports = { createOrder, approveOrder, deleteOrder };
