const Product = require("../model/productModel");
const Market = require("../model/marketModel");
const { uploadImage, DeleteFile } = require("../utils/fileUploader");
const { isValidObjectId } = require("../utils/validation");
const { escapeRegex, paginate } = require("../utils/pagination");

const getProducts = async ({ params }) => {
  const page = parseInt(params.page, 10) || 1;
  const limit = Math.min(parseInt(params.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const filter = params.state === "true" ? { approved: true } : { approved: false };

  const products = await Product.find(filter).skip(skip).limit(limit);

  // Batch market lookups instead of per-product findById (N+1 fix)
  const marketIds = [...new Set(products.map((p) => String(p.market)))];
  const markets = await Market.find({ _id: { $in: marketIds } }, "name");
  const marketMap = new Map(markets.map((m) => [String(m._id), m.name]));

  const data = products.map((product) => ({
    ...product._doc,
    market: marketMap.get(String(product.market)) || "غير محدد",
  }));
  return { message: "Products fetched successfully", data };
};

const getProduct = async ({ params }) => {
  const product = await Product.findById(params.id, [
    "title",
    "description",
    "price",
    "image",
    "market",
    "rate",
  ]);
  if (!product) {
    throw { status: 404, message: "Product not found" };
  }
  const market = await Market.findById(product.market, "name");
  const data = {
    ...product._doc,
    market: market ? market.name : "غير محدد",
  };
  return { message: "Product fetched successfully", data };
};

const approvedData = async ({ params }) => {
  const product = await Product.findByIdAndUpdate(params.id, { approved: true });
  if (!product) {
    throw { status: 404, message: "Product not found" };
  }
  return { message: "Products fetched successfully", data: product };
};

const getProductByMarket = async ({ user, params }) => {
  const page = parseInt(params.page, 10) || 1;
  const limit = Math.min(parseInt(params.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const products = await Product.find({ market: user.id }).skip(skip).limit(limit);
  return { message: "Product fetched successfully", data: products };
};

const createProduct = async ({ user, body, file }) => {
  const { title, description, price } = body;

  if (!file || !title || !description || !price) {
    throw { status: 400, message: "جميع الحقول مطلوبة" };
  }

  const imageUrl = await uploadImage(file, "uploads/products");
  const productdata = {
    title,
    description,
    price,
    market: user.id,
    image: imageUrl.publicUrl,
  };
  const newProduct = new Product(productdata);
  await newProduct.save();
  return newProduct;
};

const updateProduct = async ({ user, params, body, file }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid product ID" };
  }

  const product = await Product.findById(params.id);
  if (!product) {
    throw { status: 404, message: "المنتج غير موجود" };
  }
  if (product.market.toString() !== user.id) {
    throw { status: 403, message: "ليس لديك صلاحية لتعديل هذا المنتج" };
  }

  product.approved = false;
  if (body.title != null) product.title = body.title;
  if (body.price != null) product.price = body.price;
  if (body.description != null) product.description = body.description;
  if (file) {
    const imageUrl = await uploadImage(file, "uploads/products");
    await DeleteFile(product.image);
    product.image = imageUrl.publicUrl;
  }

  await product.save();
  return { message: "تم تحديث المنتج  بنجاح" };
};

const deleteProduct = async ({ user, params }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid product ID" };
  }

  const product = await Product.findById(params.id);
  if (!product) {
    throw { status: 404, message: "المنتج غير موجود" };
  }
  if (product.market.toString() !== user.id) {
    throw { status: 403, message: "ليس لديك صلاحية لحذف هذا المنتج" };
  }

  try {
    await DeleteFile(product.image);
  } catch (err) {
    throw { status: 500, message: err.message };
  }

  await Product.findByIdAndDelete(params.id);
  return { message: "Product deleted" };
};

const searchProduct = async ({ params }) => {
  const page = parseInt(params.page, 10) || 1;
  const limit = Math.min(parseInt(params.limit, 10) || 20, 100);
  const skip = (page - 1) * limit;

  const search = params.search;
  const regex = search ? new RegExp(escapeRegex(search), "i") : null;

  const markets = regex
    ? await Market.find({ name: regex }, "_id")
    : await Market.find({}, "_id");
  const marketIds = markets.map((market) => market._id);

  const products = await Product.find({
    $or: [
      regex ? { title: regex } : {},
      { market: { $in: marketIds } },
    ],
    approved: true,
  })
    .skip(skip)
    .limit(limit);

  // Batch market lookups instead of per-product findById (N+1 fix)
  const marketMap = new Map(markets.map((m) => [String(m._id), m.name]));

  const data = products.map((product) => ({
    ...product._doc,
    market: marketMap.get(String(product.market)) || "غير محدد",
  }));
  return { message: "Products fetched successfully", data };
};

const review = async ({ user, params, body }) => {
  const { rating } = body;
  if (user.role !== "user") {
    throw { status: 403, message: "ليس لديك صلاحية لتقييم هذا المنتج" };
  }
  const product = await Product.findById(params.id);
  if (!product) {
    throw { status: 404, message: "المنتج غير موجود" };
  }
  const alreadyReviewed = product.reviews.find(
    (rev) => rev.userId.toString() === user.id.toString(),
  );
  if (alreadyReviewed) {
    throw { status: 400, message: "أنت بالفعل قمت بتقييم هذا المنتج" };
  }

  product.reviews.push({ userId: user.id, rating });
  product.averageRating =
    product.reviews.reduce((acc, r) => acc + r.rating, 0) /
    product.reviews.length;

  await product.save();
  return { message: "تم التقييم بنجاح" };
};

module.exports = {
  getProducts,
  getProduct,
  approvedData,
  getProductByMarket,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProduct,
  review,
};
