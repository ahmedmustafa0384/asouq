const Mission = require("../model/missionModel");
const Market = require("../model/marketModel");
const Manger = require("../model/mangerModel");
const Representative = require("../model/representativeModel");
const Product = require("../model/productModel");
const { isValidObjectId } = require("../utils/validation");
const { escapeRegex, paginate } = require("../utils/pagination");

/**
 * Resolve related names for a batch of missions using batched $in queries
 * instead of per-item findById calls (eliminates N+1).
 */
const enrichMissions = async (missions) => {
  if (!missions || missions.length === 0) return [];

  const marketIds = [...new Set(missions.map((m) => String(m.market)))];
  const mangerIds = [...new Set(missions.map((m) => String(m.manger)))];
  const repIds = [...new Set(missions.map((m) => String(m.representative)))];

  const markets = await Market.find({ _id: { $in: marketIds } }, "name");
  const marketMap = new Map(markets.map((m) => [String(m._id), m.name]));

  const mangers = await Manger.find({ _id: { $in: mangerIds } }, "name");
  const mangerMap = new Map(mangers.map((m) => [String(m._id), m.name]));

  const reps = await Representative.find({ _id: { $in: repIds } }, "name");
  const repMap = new Map(reps.map((m) => [String(m._id), m.name]));

  // Collect all product IDs across all missions
  const allProductIds = [];
  for (const mission of missions) {
    for (const p of mission.products || []) {
      if (p.product) allProductIds.push(String(p.product));
    }
  }
  const uniqueProductIds = [...new Set(allProductIds)];
  const products = await Product.find(
    { _id: { $in: uniqueProductIds } },
    "_id title price",
  );
  const productMap = new Map(
    products.map((p) => [String(p._id), { _id: p._id, title: p.title, price: p.price }]),
  );

  return missions.map((mission) => {
    const products = (mission.products || []).map((p) => ({
      product: productMap.get(String(p.product)) || null,
      quantity: p.quantity,
    }));
    return {
      id: mission.id,
      market: marketMap.get(String(mission.market)) || "غير محدد",
      manger: mangerMap.get(String(mission.manger)) || "غير محدد",
      representative: repMap.get(String(mission.representative)) || "غير محدد",
      products,
      complete: mission.complete,
      approved: mission.approved,
    };
  });
};

const enrichMissionById = async (mission) => {
  if (!mission) return null;

  const [market, manger, rep] = await Promise.all([
    Market.findById(mission.market, "name"),
    Manger.findById(mission.manger, "name"),
    Representative.findById(mission.representative, "name"),
  ]);

  const productIds = (mission.products || []).map((p) => String(p.product));
  const products =
    productIds.length > 0
      ? await Product.find({ _id: { $in: productIds } }, "_id title price")
      : [];
  const productMap = new Map(
    products.map((p) => [String(p._id), { _id: p._id, title: p.title, price: p.price }]),
  );

  const formattedProducts = (mission.products || []).map((p) => ({
    product: productMap.get(String(p.product)) || null,
    quantity: p.quantity,
  }));

  return {
    id: mission.id,
    market: market ? market.name : "غير معروف",
    manger: manger ? manger.name : "غير معروف",
    representative: rep ? rep.name : "غير معروف",
    products: formattedProducts,
    complete: mission.complete,
  };
};

const getAllMissionsforRepAndMarket = async ({ user, params, query }) => {
  let missions;
  if (user.role === "representative") {
    if (params.state === "true") {
      missions = await Mission.find({
        representative: user.id,
        complete: true,
        approved: true,
      });
    } else if (params.state === "false") {
      missions = await Mission.find({
        representative: user.id,
        complete: false,
        approved: true,
      });
    }
  } else if (user.role === "market") {
    if (params.state === "true") {
      missions = await Mission.find({
        market: user.id,
        complete: true,
        approved: true,
      });
    } else if (params.state === "false") {
      missions = await Mission.find({
        market: user.id,
        complete: false,
        approved: true,
      });
    }
  }

  if (!missions) missions = [];

  const { page, limit, skip } = paginate(query);
  const total = missions.length;
  const paged = missions.slice(skip, skip + limit);
  const data = await enrichMissions(paged);

  return {
    message: "تم جلب المهمات بنجاح",
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getMissionForManger = async ({ user, query }) => {
  let missions;
  if (user.role === "admin") {
    missions = await Mission.find({});
  } else if (user.role === "manger") {
    missions = await Mission.find({ manger: user.id });
  }

  if (!missions) missions = [];

  const { page, limit, skip } = paginate(query);
  const total = missions.length;
  const paged = missions.slice(skip, skip + limit);
  const data = await enrichMissions(paged);

  return {
    message: "تم جلب المهمات بنجاح",
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getStateMissionForManger = async ({ user, params, query }) => {
  let missions;
  if (user.role === "admin") {
    if (params.state === "true") {
      missions = await Mission.find({ complete: true });
    } else if (params.state === "false") {
      missions = await Mission.find({ complete: false });
    }
  } else if (user.role === "manger") {
    if (params.state === "true") {
      missions = await Mission.find({ manger: user.id, complete: true });
    } else if (params.state === "false") {
      missions = await Mission.find({ manger: user.id, complete: false });
    }
  }

  if (!missions) missions = [];

  const { page, limit, skip } = paginate(query);
  const total = missions.length;
  const paged = missions.slice(skip, skip + limit);
  const data = await enrichMissions(paged);

  return {
    message: "تم جلب المهمات بنجاح",
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getMissionById = async ({ params }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid mission ID" };
  }

  const mission = await Mission.findById(params.id);
  if (!mission) {
    throw { status: 404, message: "لا توجد مهام" };
  }

  const data = await enrichMissionById(mission);
  return { message: "تم جلب المهمات بنجاح", data: [data] };
};

const createMission = async ({ user, body }) => {
  const { representative, market, products, manger } = body;

  const missionData = {
    representative,
    market,
    manger: user.id,
    products,
    complete: false,
  };
  const newMission = new Mission(missionData);
  await newMission.save();
  return { message: "تم انشاء المهمة بنجاح" };
};

const deleteMission = async ({ user, params }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid mission ID" };
  }

  const mission = await Mission.findById(params.id);
  if (!mission) {
    throw { status: 404, message: "المهمة غير موجودة" };
  }
  if (
    user.role !== "admin" &&
    mission.manger.toString() !== user.id
  ) {
    throw { status: 403, message: "ليس لديك صلاحية لحذف هذه المهمة" };
  }
  const Delete = await Mission.findByIdAndDelete(params.id);
  return { message: "تم احذف بنجاح", data: Delete };
};

const updateMissionStatus = async ({ user, params }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid mission ID" };
  }

  const mission = await Mission.findById(params.id);
  if (!mission) {
    throw { status: 404, message: "المهمة غير موجودة" };
  }
  if (
    user.role !== "admin" &&
    mission.manger.toString() !== user.id
  ) {
    throw { status: 403, message: "ليس لديك صلاحية لتعديل هذه المهمة" };
  }

  const updated = await Mission.findByIdAndUpdate(
    params.id,
    { complete: true },
    { new: true },
  );

  return {
    message: "تم تحديث حالة المهمة بنجاح",
    data: updated,
  };
};

const searchMissionByStateAndName = async ({ user, params, query }) => {
  const { search } = query;
  const { state } = params;
  const completeState = state === "true";

  const escapedSearch = escapeRegex(search);

  let missions;
  if (user.role === "representative") {
    const markets = await Market.find({
      name: { $regex: escapedSearch, $options: "i" },
    });
    const marketIds = markets.map((m) => m._id);

    const mangers = await Manger.find({
      name: { $regex: escapedSearch, $options: "i" },
    });
    const mangerIds = mangers.map((m) => m._id);

    missions = await Mission.find({
      complete: completeState,
      representative: user.id,
      $or: [{ market: { $in: marketIds } }, { manger: { $in: mangerIds } }],
    });
  } else if (
    user.role === "market" ||
    user.role === "manger" ||
    user.role === "admin"
  ) {
    const reps = await Representative.find({
      name: { $regex: escapedSearch, $options: "i" },
    });
    const repIds = reps.map((r) => r._id);

    const mangers = await Manger.find({
      name: { $regex: escapedSearch, $options: "i" },
    });
    const mangerIds = mangers.map((m) => m._id);

    missions = await Mission.find({
      complete: completeState,
      market: user.id,
      $or: [
        { representative: { $in: repIds } },
        { manger: { $in: mangerIds } },
      ],
    });
  }

  if (!missions) missions = [];

  const { page, limit, skip } = paginate(query);
  const total = missions.length;
  const paged = missions.slice(skip, skip + limit);
  const data = await enrichMissions(paged);

  return {
    message: "تم جلب المهمات بنجاح",
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const unApproveMission = async ({ user, params }) => {
  if (!isValidObjectId(params.id)) {
    throw { status: 400, message: "Invalid mission ID" };
  }

  const mission = await Mission.findById(params.id);
  if (!mission) {
    throw { status: 404, message: "المهمة غير موجودة" };
  }
  if (
    user.role !== "admin" &&
    mission.manger.toString() !== user.id
  ) {
    throw { status: 403, message: "ليس لديك صلاحية لإلغاء الموافقة على هذه المهمة" };
  }
  const updated = await Mission.findByIdAndUpdate(
    params.id,
    { approved: false },
    { new: true },
  );
  return {
    message: "تم إلغاء الموافقة على المهمة بنجاح",
    data: updated,
  };
};

module.exports = {
  getAllMissionsforRepAndMarket,
  getMissionForManger,
  getStateMissionForManger,
  getMissionById,
  createMission,
  deleteMission,
  updateMissionStatus,
  searchMissionByStateAndName,
  unApproveMission,
};
