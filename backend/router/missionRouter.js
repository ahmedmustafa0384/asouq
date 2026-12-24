const { Router } = require("express");
const router = Router();
const {
  getAllMissionsforRepAndMarket,
  getStateMissionForManger,
  getMissionForManger,
  getMissionById,
  createMission,
  deleteMission,
  updateMissionStatus,
  searchMissionByStateAndName,
  unApproveMission,
} = require("../controllers/missionController");
const { isMarketOrRep, isManger, isAuth } = require("../middleware/authMiddleware");
router.get("/manger", isManger, getMissionForManger);
router.get("/manger/state/:state", isManger, getStateMissionForManger);
router.get("/search/:state", isMarketOrRep, searchMissionByStateAndName);
router.get("/state/:state", isMarketOrRep, getAllMissionsforRepAndMarket);
router.get("/:id", isAuth, getMissionById);
router.post("/", isManger, createMission);
router.delete("/:id", isManger, deleteMission);
router.patch("/:id/complete", isManger, updateMissionStatus);
router.patch("/:id/approved", isManger, unApproveMission);

module.exports = router;
