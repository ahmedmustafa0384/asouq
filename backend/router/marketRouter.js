const express = require("express");
const router = express.Router();
const upload = require("../middleware/multer");
const {
  marketDashboard,
  approveData,
  getAllMarket,
  searchInMarket,
  getMarketById,
  login,
  register,
  deleteMarket,
  updataAccount,
  forgotPassword,
  resetPassword,
} = require("../controllers/marketController");
const { isMarket, isManger, isAuth } = require("../middleware/authMiddleware");
const uploadFields = upload.fields([
  { name: "BusinessRecords", maxCount: 1 },
  { name: "taxID", maxCount: 1 },
]);

router.get("/approved/:state", isManger, getAllMarket);
router.get("/approvedData/:id", isManger, approveData);
router.get("/dashboard", isMarket, marketDashboard);
router.put("/account", isManger, updataAccount);

router.get("/searsh/:name", isManger, searchInMarket);
router.get("/:id", isAuth, getMarketById);
router.post("/login", login);
router.post("/register", uploadFields, register);
router.delete("/:id", isManger, deleteMarket);
router.post("/forgot-password/", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router;
