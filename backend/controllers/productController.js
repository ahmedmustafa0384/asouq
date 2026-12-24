const {
  getProducts: getProductsService,
  getProduct: getProductService,
  approvedData: approvedDataService,
  getProductByMarket: getProductByMarketService,
  createProduct: createProductService,
  updateProduct: updateProductService,
  deleteProduct: deleteProductService,
  searchProduct: searchProductService,
  review: reviewService,
} = require("../services/productService");

const getProducts = async (req, res) => {
  try {
    const result = await getProductsService({ params: { ...req.params, ...req.query } });
    res.status(200).json(result);
  } catch (error) {
    console.log({ message: error });
    res.status(500).json({ message: "حدث مشكلة في جلب البيانات" });
  }
};

const getProduct = async (req, res) => {
  try {
    const result = await getProductService({ params: req.params });
    res.status(200).json(result);
  } catch (error) {
    console.log({ message: error });
    res.status(error.status || 404).json({ message: error.message || "Product not found" });
  }
};

const approvedData = async (req, res) => {
  try {
    const result = await approvedDataService({ params: req.params });
    res.status(200).json(result);
  } catch (error) {
    console.log({ message: error.message });
    res.status(error.status || 404).json({ message: error.message || "Product not found" });
  }
};

const getProductByMarket = async (req, res) => {
  try {
    const result = await getProductByMarketService({ user: req.user, params: { ...req.params, ...req.query } });
    res.status(200).json(result);
  } catch (error) {
    console.log({ message: error.message });
    res.status(404).json({ message: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const newProduct = await createProductService({ user: req.user, body: req.body, file: req.file });
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(error.status || 400).json({ message: error.message || "حدث خطأ أثناء إنشاء المنتج" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const result = await updateProductService({ user: req.user, params: req.params, body: req.body, file: req.file });
    res.json(result);
  } catch (error) {
    res.status(error.status || 400).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const result = await deleteProductService({ user: req.user, params: req.params });
    res.json(result);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

const searchProduct = async (req, res) => {
  try {
    const result = await searchProductService({ params: { ...req.params, ...req.query } });
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const review = async (req, res) => {
  try {
    const result = await reviewService({ user: req.user, params: req.params, body: req.body });
    res.status(201).json(result);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  getProduct,
  getProductByMarket,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProduct,
  review,
  approvedData,
};
