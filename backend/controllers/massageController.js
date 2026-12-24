const Message = require("../model/massageModel");
const Manger = require("../model/mangerModel");
const Market = require("../model/marketModel");
const Representative = require("../model/representativeModel");
// إنشاء رسالة جديدة
const createMessagForMarket = async (req, res) => {
  const { id, massage } = req.body;
  try {
    const massageData = {
      from: req.user.id,
      toModel: "market",
      to: id,
      content: massage,
    };
    const message = await Message.create(massageData);
    res.status(201).json({
      status: "success",
      data: message,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};
const createMessagForRep = async (req, res) => {
  const { id, massage } = req.body;
  try {
    const massageData = {
      from: req.user.id,
      toModel: "representative",
      to: id,
      content: massage,
    };
    const message = await Message.create(massageData);
    res.status(201).json({
      status: "success",
      data: message,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};
// الحصول على جميع الرسائل لمستخدم معين
const getUserMessages = async (req, res) => {
  const data = [];
  try {
    const massages = await Message.find({
      to: req.user.id,
    }).sort({ timestamp: -1 });

    // Batch resolve sender names instead of per-message findById (N+1 fix)
    const fromIds = [...new Set(massages.map((m) => String(m.from)))];
    const senders = await Manger.find({ _id: { $in: fromIds } }, "name");
    const senderMap = new Map(senders.map((s) => [String(s._id), s.name]));

    for (const massage of massages) {
      const addData = {
        massage: massage.content,
        manger: senderMap.get(String(massage.from)) || null,
      };
      data.push(addData);
    }
    res.status(200).json({
      status: "success",
      data: data,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};
// الرد  علي الرسائل من المندوب و المتجر
const createMessagForManger = async (req, res) => {
  const { managerId, massage } = req.body;
  try {
    const massageData = {
      from: req.user.id,
      fromModel: req.user.role,
      toModel: "manager",
      to: managerId,
      content: massage,
    };
    const message = await Message.create(massageData);
    res.status(201).json({
      status: "success",
      data: message,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};
const getMassageForManger = async (req, res) => {
  const data = [];
  try {
    const massages = await Message.find({ to: req.user.id });

    // Collect all sender IDs by model type for batched lookups
    const marketIds = [];
    const repIds = [];
    for (const m of massages) {
      if (m.fromModel === "market") marketIds.push(String(m.from));
      if (m.fromModel === "representative") repIds.push(String(m.from));
    }

    const markets = await Market.find({ _id: { $in: marketIds } }, "name");
    const marketMap = new Map(markets.map((m) => [String(m._id), m.name]));

    const reps = await Representative.find({ _id: { $in: repIds } }, "name");
    const repMap = new Map(reps.map((r) => [String(r._id), r.name]));

    for (const massage of massages) {
      let fromName = "غير معروف";
      if (massage.fromModel === "market") {
        fromName = marketMap.get(String(massage.from)) || "غير معروف";
      }
      if (massage.fromModel === "representative") {
        fromName = repMap.get(String(massage.from)) || "غير معروف";
      }
      const addData = {
        id: massage._id,
        massage: massage.content,
        fromID: massage.from,
        from: fromName,
        fromModel: massage.fromModel,
      };
      data.unshift(addData);
    }
    res.status(200).json({ status: 200, data: data });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};
// حذف رسالة
deleteMessage = async (req, res) => {
  try {
    await Message.findByIdAndDelete(req.params.messageId);

    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (error) {
    res.status(400).json({
      status: "fail",
      message: error.message,
    });
  }
};

// الحصول على الرسائل غير المقروءة
module.exports = {
  createMessagForMarket,
  createMessagForRep,
  getUserMessages,
  deleteMessage,
  createMessagForManger,
  getMassageForManger,
};
