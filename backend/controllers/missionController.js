const {
  getAllMissionsforRepAndMarket: getAllMissionsforRepAndMarketService,
  getMissionForManger: getMissionForMangerService,
  getStateMissionForManger: getStateMissionForMangerService,
  getMissionById: getMissionByIdService,
  createMission: createMissionService,
  deleteMission: deleteMissionService,
  updateMissionStatus: updateMissionStatusService,
  searchMissionByStateAndName: searchMissionByStateAndNameService,
  unApproveMission: unApproveMissionService,
} = require("../services/missionService");

const getAllMissionsforRepAndMarket = async (req, res) => {
  try {
    const result = await getAllMissionsforRepAndMarketService({
      user: req.user,
      params: req.params,
      query: req.query,
    });
    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "حدث خطأ أثناء جلب المهمات" });
  }
};

const getMissionForManger = async (req, res) => {
  try {
    const result = await getMissionForMangerService({
      user: req.user,
      query: req.query,
    });
    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

const getStateMissionForManger = async (req, res) => {
  try {
    const result = await getStateMissionForMangerService({
      user: req.user,
      params: req.params,
      query: req.query,
    });
    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "حدث خطأ في الخادم" });
  }
};

const getMissionById = async (req, res) => {
  try {
    const result = await getMissionByIdService({ params: req.params });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

const createMission = async (req, res) => {
  try {
    const result = await createMissionService({ user: req.user, body: req.body });
    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({
      massaeg: "حدث خطاء اثناء ارسال المهمة الرجاء التاكد من ",
    });
  }
};

const deleteMission = async (req, res) => {
  try {
    const result = await deleteMissionService({ user: req.user, params: req.params });
    res.status(200).json(result);
  } catch (error) {
    res.status(error.status || 500).json({ massaeg: error.message || "حدث مشكلة اثناء الحذف " });
  }
};

const updateMissionStatus = async (req, res) => {
  try {
    const result = await updateMissionStatusService({ user: req.user, params: req.params });
    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

const searchMissionByStateAndName = async (req, res) => {
  try {
    const result = await searchMissionByStateAndNameService({ user: req.user, params: req.params, query: req.query });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ message: "حدث خطأ في الخادم" });
  }
};

const unApproveMission = async (req, res) => {
  try {
    const result = await unApproveMissionService({ user: req.user, params: req.params });
    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(error.status || 500).json({ message: error.message || "حدث خطأ في الخادم" });
  }
};

module.exports = {
  getMissionForManger,
  getStateMissionForManger,
  getAllMissionsforRepAndMarket,
  getMissionById,
  createMission,
  deleteMission,
  updateMissionStatus,
  searchMissionByStateAndName,
  unApproveMission,
};
