const { Router } = require("express");
const router = Router();
const upload = require("../middleware/multer");

const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductByMarket,
  searchProduct,
  review,
  approvedData,
} = require("../controllers/productController");
const { isMarket, isUser, isManger, isAuth } = require("../middleware/authMiddleware");

router.get("/approved/:state", isManger, getProducts);
router.patch("/approvedData/:id", isManger, approvedData);
router.get("/market/prodact", isMarket, getProductByMarket);
router.get("/search/:search", searchProduct);
router.get("/:id", getProduct);
router.post("/:id/review", isUser, review);
router.post("/", isMarket, upload.single("image"), createProduct);
router.patch("/:id", isMarket, upload.single("image"), updateProduct);
router.delete("/:id", isMarket, deleteProduct);
module.exports = router;
