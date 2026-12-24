const { escapeRegex } = require("../utils/pagination");
const Representative = require("../model/representativeModel");
const Mission = require("../model/missionModel");
const bcrypt = require("bcrypt");
const Order = require("../model/orderModel");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { uploadImage, DeleteFile } = require("../utils/fileUploader");
const sendEmail = require("../utils/sendEmail");
const { buildResetUrl } = require("../utils/resetUrl");

const repDashboard = async (req, res) => {
  let data = {};
  try {
    const missions = await Mission.find({ representative: req.user.id });
    const missionComplete = await Mission.countDocuments({
      complete: true,
      representative: req.user.id,
    });
    const missionUnComplete = await Mission.countDocuments({
      complete: false,
      representative: req.user.id,
    });
    const orders = await Order.countDocuments({ representative: req.user.id });
    const representative = await Representative.findById(req.user.id);
    data = {
      totalMissions: missions.length,
      completedMissions: missionComplete,
      pendingMissions: missionUnComplete,
      orders: orders,
      accounts: representative.accounts,
    };
    res.status(200).json({ message: "تم جلب البيانات بنجاح", data });
  } catch (error) {
    res.status(500).json({ message: "حدث خطأ في جلب البيانات", error: error });
  }
};

const getAllRepresentative = async (req, res) => {
  let data = [];
  try {
    let representatives = "";
    if (req.params.state == "true") {
      representatives = await Representative.find({ approved: true }, [
        "name",
        "id",
      ]);
    }
    if (req.params.state == "false") {
      representatives = await Representative.find({ approved: false }, [
        "name",
        "id",
      ]);
    }

    // Batch mission counts per rep instead of per-rep countDocuments loops (N+1 fix)
    const repIds = representatives.map((r) => r.id);
    const missionStats = await Mission.aggregate([
      { $match: { representative: { $in: repIds } } },
      {
        $group: {
          _id: "$representative",
          completeCount: {
            $sum: { $cond: [{ $eq: ["$complete", true] }, 1, 0] },
          },
          incompleteCount: {
            $sum: { $cond: [{ $eq: ["$complete", false] }, 1, 0] },
          },
        },
      },
    ]);
    const statsMap = new Map(
      missionStats.map((s) => [String(s._id), s])
    );

    for (const rep of representatives) {
      const stats = statsMap.get(String(rep.id)) || {
        completeCount: 0,
        incompleteCount: 0,
      };
      const newRep = {
        id: rep.id,
        name: rep.name,
        missionComplet: stats.completeCount,
        missionUnComplet: stats.incompleteCount,
      };
      data.push(newRep);
    }
    res.status(200).json({ massage: "تم جلب المندوبين بنجاح", data: data });
  } catch (error) {
    res.status(500).json({ message: "لم نستطع جلب المندوبين", error });
  }
};
const searchInRepresentative = async (req, res) => {
  let data = [];
  let representative;
  try {
    const name = req.params.name;
    const regex = name && name !== "undefined" ? new RegExp(escapeRegex(name), "i") : null;
    if (!regex) {
      representative = await Representative.find({}, ["name", "id"]);
    } else {
      representative = await Representative.find(
        { name: regex },
        ["name", "id"],
      );
    }

    // Batch mission counts per rep instead of per-rep countDocuments loops (N+1 fix)
    const repIds = representative.map((r) => r.id);
    const missionStats = await Mission.aggregate([
      { $match: { representative: { $in: repIds } } },
      {
        $group: {
          _id: "$representative",
          completeCount: {
            $sum: { $cond: [{ $eq: ["$complete", true] }, 1, 0] },
          },
          incompleteCount: {
            $sum: { $cond: [{ $eq: ["$complete", false] }, 1, 0] },
          },
        },
      },
    ]);
    const statsMap = new Map(
      missionStats.map((s) => [String(s._id), s])
    );

    for (const rep of representative) {
      const stats = statsMap.get(String(rep.id)) || {
        completeCount: 0,
        incompleteCount: 0,
      };
      const newRep = {
        id: rep.id,
        name: rep.name,
        missionComplet: stats.completeCount,
        missionUnComplet: stats.incompleteCount,
      };
      data.push(newRep);
    }
    res.status(200).json({ massage: "تم جلب المندوبين بنجاح", data: data });
  } catch (error) {
    res.status(404).json({ message: "لا يوجد مندوبين بهذا لاسم    ", error });
  }
};
const getRepresentativeById = async (req, res) => {
  try {
    const representative = await Representative.findById(req.params.id);
    if (!representative) {
      return res.status(404).json({ message: "Representative not found" });
    }
    // Generate fresh signed URLs for the identity documents
    // const identityFrontSignedUrl = await generateSignedUrl(representative.identityFront.fileName);
    // const identityBackSignedUrl = await generateSignedUrl(representative.identityBack.fileName);

    // Create a response object with signed URLs
    const responseData = {
      _id: representative._id,
      name: representative.name,
      email: representative.email,
      phone: representative.phone,
      identityFront: representative.identityFront,
      identityBack: representative.identityBack,
      location: representative.location,
      accounts: representative.accounts,
      createdAt: representative.createdAt,
      updatedAt: representative.updatedAt,
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.log("Error fetching representative:", error);
    res.status(500).json({ message: "Error fetching Representative", error });
  }
};
const uploudLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    const representative = await Representative.findById(req.user.id);
    if (!representative) {
      return res.status(404).json({ message: "Representative not found" });
    }
    representative.location = {
      longitude: longitude,
      latitude: latitude,
    };
    await representative.save();
    res.status(200).json({ message: "Location updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error updating location", error });
  }
};
const deleteRepresentative = async (req, res) => {
  try {
    const representative = await Representative.findById(req.params.id);
    if (!representative) {
      return res.status(404).json({ message: "لا يوجد مندوب " });
    }
    try {
      const deleteIdentityFront = await DeleteFile(
        representative.identityFront,
      );
      const deleteIdentityBack = await DeleteFile(representative.identityBack);
    } catch (err) {
      res.json({ massage: "فشل مسح صور البطاقة" });
    }
    const deleteRep = await Representative.findOneAndDelete(req.params.id);
    res.status(200).json({ message: "Market deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting Market", error });
  }
};
const updataAccount = async (req, res) => {
  const { id, account } = req.body;
  const amount = parseFloat(account);
  if (isNaN(amount)) {
    return res.status(400).json({ message: "Invalid amount" });
  }
  try {
    const representative = await Representative.findByIdAndUpdate(
      id,
      { $inc: { accounts: amount } },
      { new: true }
    );
    if (!representative) {
      return res.status(404).json({ message: "Representative not found" });
    }
    res.status(200).json({ message: "Account updated successfully", data: representative });
  } catch (error) {
    res.status(500).json({ message: "Error updating account", error: error.message });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const rep = await Representative.findOne({ email });
    if (!rep) {
      return res.status(404).json({ message: "Invalid email or password" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, rep.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { email: rep.email, id: rep._id, role: rep.role }, // تصحيح: استخدام rep بدلاً من Representative
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ message: "Something went wrong", error });
  }
};

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        message: "الاسم والبريد الإلكتروني وكلمة المرور ورقم الهاتف مطلوبة",
      });
    }
    const existingRepresentative = await Representative.findOne({ email });
    if (existingRepresentative) {
      return res.status(400).json({
        message: "البريد الإلكتروني مستخدم بالفعل",
      });
    }
    const existingPhone = await Representative.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({
        message: "رقم الهاتف مستخدم بالفعل",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (!req.files || !req.files.identityFront || !req.files.identityBack) {
      return res.status(400).json({
        message: "صور البطاقة الشخصية مطلوبة",
      });
    }

    let identityFrontUrl = null;
    let identityBackUrl = null;

    // رفع صورة الهوية الأمامية
    if (req.files && req.files.identityFront && req.files.identityFront[0]) {
      try {
        const frontResult = await uploadImage(
          req.files.identityFront[0],
          "uploads/RepIdentity/",
        );
        identityFrontUrl = frontResult.publicUrl;
      } catch (uploadError) {
        console.error("Front identity upload error:", uploadError);
        return res.status(400).json({
          success: false,
          error:
            "Failed to upload front identity image: " + uploadError.message,
        });
      }
    }

    // رفع صورة الهوية الخلفية
    if (req.files && req.files.identityBack && req.files.identityBack[0]) {
      try {
        const backResult = await uploadImage(
          req.files.identityBack[0],
          "uploads/RepIdentity/",
        );
        identityBackUrl = backResult.publicUrl;
      } catch (uploadError) {
        console.error("Back identity upload error:", uploadError);
        return res.status(400).json({
          success: false,
          error: "Failed to upload back identity image: " + uploadError.message,
        });
      }
    }
    // Upload identity documents and get both public URLs and file names
    // try {
    //     identityFrontUpload = await uploadToGCS(req.files.identityFront[0]);
    //     identityBackUpload = await uploadToGCS(req.files.identityBack[0]);
    // } catch (error) {
    //     console.error("GCS upload error:", error);
    //     return res.status(500).json({
    //         message: "Error uploading identity documents",
    //         error: error.message
    //     });
    // }
    const representativeData = {
      name,
      email,
      password: hashedPassword,
      role: "representative",
      approved: false,
      accounts: "0",
      phone,
      identityFront: identityFrontUrl,
      identityBack: identityBackUrl,
    };

    const newRepresentative = new Representative(representativeData);
    await newRepresentative.save();

    const token = jwt.sign(
      { email: newRepresentative.email, id: newRepresentative._id },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    // Create a response object with signed URLs
    const responseData = {
      _id: newRepresentative._id,
      name: newRepresentative.name,
      email: newRepresentative.email,
      phone: newRepresentative.phone,
      identityFront: identityFrontUrl,
      identityBack: identityBackUrl,
      token: token,
    };

    res.status(201).json(responseData);
  } catch (error) {
    console.log("Error in registration:", error);
    res.status(500).json({
      message: "حدث  خطاء اثناء التسجيل الرجاء المحاولة مرة اخري ",
    });
  }
};
const approveData = async (req, res) => {
  try {
    const rep = await Representative.findByIdAndUpdate(req.params.id, {
      approved: true,
    });
    if (!rep) {
      return res.status(404).json({ message: "Representative not found" });
    }
    rep.approved = true;
    await rep.save();
    res.status(200).json({ message: "Representative approved successfully" });
  } catch (error) {
    res.status(500).json({ message: "Representative approving Market", error });
  }
};
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const representative = await Representative.findOne({ email });
    if (!representative) {
      // Avoid user enumeration: respond as if the email was accepted
      return res.json({ message: "رابط تحديث كلمة السر تم ارساله الي بريدك" });
    }

    const token = jwt.sign({ id: representative._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    const resetLink = buildResetUrl(token, "/reset-password/representative");

    try {
      await sendEmail(
        representative.email,
        "إعادة تعيين كلمة المرور",
        `مرحباً ${representative.name}،

        نود إعلامك بأننا تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك.
        
        يرجى النقر على الرابط أدناه لإعادة تعيين كلمة المرور:
        ${resetLink}
        
        هذا الرابط صالح لمدة ساعة واحدة فقط.
        
        إذا لم تقم بطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذا البريد الإلكتروني.
        
        مع خالص التحيات،
        فريق a-souq.com`,
      );
    } catch (mailError) {
      console.error("Email send error:", mailError.message);
      return res
        .status(500)
        .json({ message: "فشل إرسال رابط إعادة تعيين كلمة المرور" });
    }

    res.json({ message: "رابط تحديث كلمة السر تم ارساله الي بريدك" });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const representative = await Representative.findById(decoded.id);
    if (!representative)
      return res.status(404).json({ message: "User not found" });

    const hashedPassword = await bcrypt.hash(password, 10);
    representative.password = hashedPassword;
    await representative.save();

    res.json({ message: "تم تحديث كلمة السر بنجاح" });
  } catch (err) {
    console.log(err);
    res.status(400).json({ message: "Invalid or expired token" });
  }
};

module.exports = {
  repDashboard,
  getAllRepresentative,
  searchInRepresentative,
  getRepresentativeById,
  deleteRepresentative,
  uploudLocation,
  updataAccount,
  login,
  register,
  approveData,
  forgotPassword,
  resetPassword,
};
