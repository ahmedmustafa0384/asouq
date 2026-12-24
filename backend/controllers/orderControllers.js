const { createOrder: createOrderService, approveOrder: approveOrderService, deleteOrder: deleteOrderService } = require("../services/orderService");
const Product = require("../model/productModel");
const Market = require("../model/marketModel");
const { escapeRegex } = require("../utils/pagination");

// إنشاء طلب جديد
const createOrder = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "يرجي تسجيل الدخول" });
    }
    const newOrder = await createOrderService({ user: req.user, body: req.body });
    res.status(201).json({
      message: "تم إنشاء الطلب بنجاح",
      data: newOrder,
    });
  } catch (error) {
    console.error(error);
    res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

// الحصول على جميع الطلبات
const getAllOrdersForRep = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "يرجي تسجيل الدخول" });
  }

  try {
    let data = [];
    let orders = [];
    if (req.user.role == "representative") {
      orders = await Order.find({ representative: req.user.id }, [
        "client",
        "product",
        "quantity",
      ]);
    }
    if (req.user.role == "market") {
      orders = await Order.find({ market: req.user.id, approved: true }, [
        "client",
        "product",
        "quantity",
      ]);
    }
    if (req.user.role == "admin" || req.user.role == "manger") {
      orders = await Order.find({ approved: true }, [
        "client",
        "product",
        "quantity",
      ]);
    }

    // Batch product lookups instead of per-order findById (N+1 fix)
    const productIds = [...new Set(orders.map((o) => String(o.product)))];
    const products = await Product.find({ _id: { $in: productIds } }, "title");
    const productMap = new Map(products.map((p) => [String(p._id), p.title]));

    for (const order of orders) {
      const ordardata = {
        id: order._id,
        client: order.client,
        product: productMap.get(String(order.product)) || "غير متوفر",
        quantity: order.quantity,
        approved: order.approved,
      };
      data.push(ordardata);
    }

    console.log(data);
    res.status(200).json({
      message: "تم جلب الطلبات بنجاح",
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "حدث خطأ في الخادم" });
  }
};
const getOrderByState = async (req, res) => {
  let data = [];
  const orders = await Order.find({ approved: req.params.state }, [
    "client",
    "product",
    "quantity",
  ]);

  // Batch product lookups instead of per-order findById (N+1 fix)
  const productIds = [...new Set(orders.map((o) => String(o.product)))];
  const products = await Product.find({ _id: { $in: productIds } }, "title");
  const productMap = new Map(products.map((p) => [String(p._id), p.title]));

  for (const order of orders) {
    const ordardata = {
      id: order._id,
      client: order.client,
      product: productMap.get(String(order.product)) || "غير متوفر",
      quantity: order.quantity,
    };
    data.push(ordardata);
  }
  res.status(200).json({
    message: "تم جلب الطلبات بنجاح",
    data: data,
  });
};
// الحصول على طلب بواسطة المعرف
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id, [
      "client",
      "product",
      "quantity",
      "phone",
      "address",
      "number",
      "totalAmount",
    ]);
    console.log(order);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    const product = await Product.findById(order.product, ["title", "market"]);
    if (!product) {
      const ordardata = {
        id: order._id,
        client: order.client,
        product: "غير متوفر",
        phone: order.phone,
        address: order.address,
        market: "غير متوفر",
        quantity: order.quantity,
      };

      res.status(200).json({
        message: "تم جلب الطلب بنجاح",
        data: ordardata,
      });
    } else {
      const market = await Market.findById(product.market, ["name"]);
      const ordardata = {
        id: order._id,
        client: order.client,
        product: product.title,
        phone: order.phone,
        address: order.address,
        market: market ? market.name : "غير متوفر",
        quantity: order.quantity,
      };

      res.status(200).json({
        message: "تم جلب الطلب بنجاح",
        data: ordardata,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "حدث خطأ في الخادم" });
  }
};

// تحديث حالة الطلب
const getOrderSearch = async (req, res) => {
  try {
    let data = [];
    if (!req.user) {
      return res.status(401).json({ message: "يرجي تسجيل الدخول" });
    }
    const searchRegex = new RegExp(escapeRegex(req.params.search), "i");

    if (req.user.role == "representative") {
      const orders = await Order.find({
        representative: req.user.id,
        $or: [
          { client: searchRegex },
          { phone: searchRegex },
          { address: searchRegex },
        ],
      }).populate("product", "title");

      // Batch product lookups instead of per-order findById (N+1 fix)
      const productIds = [...new Set(orders.map((o) => String(o.product)))];
      const products = await Product.find({ _id: { $in: productIds } }, "title");
      const productMap = new Map(products.map((p) => [String(p._id), p.title]));

      for (const order of orders) {
        const ordardata = {
          id: order._id,
          client: order.client,
          product: productMap.get(String(order.product)) || "غير متوفر",
          quantity: order.quantity,
        };
        data.push(ordardata);
      }
    }
    if (req.user.role == "market") {
      const orders = await Order.find({
        market: req.user.id,
        $or: [{ client: searchRegex }],
      }).populate("product", "title");

      // Batch product lookups instead of per-order findById (N+1 fix)
      const productIds = [...new Set(orders.map((o) => String(o.product)))];
      const products = await Product.find({ _id: { $in: productIds } }, "title");
      const productMap = new Map(products.map((p) => [String(p._id), p.title]));

      for (const order of orders) {
        const ordardata = {
          id: order._id,
          client: order.client,
          product: productMap.get(String(order.product)) || "غير متوفر",
          quantity: order.quantity,
        };
        data.push(ordardata);
      }
    }
    if (req.user.role == "admin" || req.user.role == "manger") {
      const orders = await Order.find({
        $or: [{ client: searchRegex }],
      }).populate("product", "title");

      // Batch product lookups instead of per-order findById (N+1 fix)
      const productIds = [...new Set(orders.map((o) => String(o.product)))];
      const products = await Product.find({ _id: { $in: productIds } }, "title");
      const productMap = new Map(products.map((p) => [String(p._id), p.title]));

      for (const order of orders) {
        const ordardata = {
          id: order._id,
          client: order.client,
          product: productMap.get(String(order.product)) || "غير متوفر",
          quantity: order.quantity,
        };
        data.push(ordardata);
      }
    }

    res.status(200).json({
      message: "تم تحديث حالة الطلب بنجاح",
      data: data,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "حدث خطأ في الخادم" });
  }
};

// حذف طلب
const approveOrder = async (req, res) => {
  try {
    const updated = await approveOrderService({ user: req.user, orderId: req.params.id });
    res.status(200).json({
      message: "تم تحديث حالة الطلب بنجاح",
      data: updated,
    });
  } catch (error) {
    console.error(error);
    res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};
const deleteOrder = async (req, res) => {
  try {
    await deleteOrderService({ user: req.user, orderId: req.params.id });
    res.status(200).json({
      message: "تم حذف الطلب بنجاح",
    });
  } catch (error) {
    console.error(error);
    res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

module.exports = {
  createOrder,
  getAllOrdersForRep,
  getOrderById,
  getOrderSearch,
  deleteOrder,
  getOrderByState,
  approveOrder,
};
