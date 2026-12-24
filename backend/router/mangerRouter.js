const { Router } = require("express");
const router = Router();
const upload = require("../middleware/multer");
const {
  deleteManger,
  updateAccount,
  getAllManger,
  mangerDashboard,
  searchInManger,
  getMangerById,
  login,
  register,
} = require("../controllers/mangerController");
const { isManger, isAuth } = require("../middleware/authMiddleware");
const uploadFields = upload.fields([
  { name: "identityFront", maxCount: 1 },
  { name: "identityBack", maxCount: 1 },
]);
router.get("/", isManger, getAllManger);
router.get("/searsh/:name", isManger, searchInManger);
router.get("/mangerDashboard", isManger, mangerDashboard);
router.put("/account", isManger, updateAccount);
router.get("/:id", isAuth, getMangerById);
router.post("/login", login);
router.post("/register", uploadFields, register);
router.delete("/:id", isManger, deleteManger);
module.exports = router;
