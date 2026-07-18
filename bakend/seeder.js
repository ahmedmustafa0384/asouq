const mongoose = require("mongoose");

// قم بتعديل مسارات الملفات (Paths) بناءً على هيكلة الفولدرات عندك في المشروع
const Manger = require("./model/mangerModel"); // تأكد من الاسم كما هو مكتوب عندك 'Manger'
const Market = require("./model/marketModel");
const Massage = require("./model/massageModel"); // تأكد من الاسم 'Massage' بدلاً من Message كما بموديلك
const Mission = require("./model/missionModel");
const Order = require("./model/orderModel");
const Representative = require("./model/representativeModel");
const Product = require("./model/productModel");
const User = require("./model/userModel");

// ضع رابط قاعدة البيانات الخاصة بك هنا (مثال لوكال أو أطلس)
const MONGO_URI = "mongodb://localhost:27017/asouq"; // استبدل هذا بالـ URI الخاص بك إذا كنت تستخدم MongoDB Atlas أو أي خدمة أخرى

const seedDatabase = async () => {
  try {
    // 1. الاتصال بقاعدة البيانات
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB successfully.");

    // 2. تنظيف الداتا القديمة تماماً لتجنب مشاكل الـ Unique keys
    await Manger.deleteMany({});
    await Market.deleteMany({});
    await Massage.deleteMany({});
    await Mission.deleteMany({});
    await Order.deleteMany({});
    await Representative.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log("Old data cleared.");

    // 3. إدخال بيانات المديرين (Managers)
    const managers = await Manger.create([
      {
        name: "أحمد مصطفى",
        email: "ahmed.manager@asouq.com",
        password: "password123", // طولها بين 7 و 64
        role: "admin",
        phone: "01012345678",
        identityFront: "img_front_admin_1.jpg",
        identityBack: "img_back_admin_1.jpg",
        accounts: "15000",
      },
      {
        name: "محمود رأفت",
        email: "mahmoud.manger@asouq.com",
        password: "password123",
        role: "manger",
        phone: "01112345678",
        identityFront: "img_front_manager_2.jpg",
        identityBack: "img_back_manager_2.jpg",
        accounts: "0",
      },
    ]);

    // 4. إدخال بيانات الأسواق / المتاجر (Markets)
    const markets = await Market.create([
      {
        name: "متجر التوحيد والنور",
        email: "tawhid@market.com",
        password: "marketpassword1",
        phone: "01223456789", // 11 رقم ومطابق للـ Regex
        BusinessRecords: "BR-998877",
        taxID: "TAX-112233",
        role: "market",
        accounts: "4500",
        approved: true,
      },
      {
        name: "سوبر ماركت النجمة",
        email: "negma@market.com",
        password: "marketpassword2",
        phone: "01553456789",
        BusinessRecords: "BR-445566",
        taxID: "TAX-445566",
        role: "market",
        accounts: "0",
        approved: false,
      },
    ]);

    // 5. إدخال بيانات المستخدمين العاديين (Users)
    const users = await User.create([
      {
        name: "عميل كريم محمد",
        email: "karim@user.com",
        password: "userpassword1",
        role: "user",
      },
      {
        name: "عميل سارة أحمد",
        email: "sara@user.com",
        password: "userpassword2",
        role: "user",
      },
    ]);

    // 6. إدخال بيانات المناديب (Representatives)
    const reps = await Representative.create([
      {
        name: "مندوب هاني شاكر",
        email: "hani@rep.com",
        password: "reppassword1",
        phone: "01098765432",
        identityFront: "rep_front_1.jpg",
        identityBack: "rep_back_1.jpg",
        role: "representative",
        location: { longitude: 31.2357, latitude: 30.0444 }, // إحداثيات القاهرة كمثال
        accounts: "350",
        approved: true,
      },
    ]);

    // 7. إدخال المنتجات (Products) - مربوطة بـ User حسب الـ ref في الـ Model بتاعك
    const products = await Product.create([
      {
        title: "شاحن سريع 20 وات",
        description:
          "شاحن يدعم الشحن السريع لجميع الهواتف الذكية مع ضمان لمدة عام.",
        price: 350,
        image: "charger_20w.jpg",
        market: users[0]._id, // مربوط بـ User حسب الـ Schema
        reviews: [
          {
            userId: users[1]._id,
            rating: 5,
            comment: "ممتاز وسريع جداً ننصح به",
          },
        ],
        averageRating: 5,
        approved: true,
      },
      {
        title: "سماعة بلوتوث لاسلكية",
        description: "سماعة عازلة للضوضاء تعمل حتى 10 ساعات متواصلة.",
        price: 750,
        image: "wireless_earbuds.jpg",
        market: users[1]._id,
        reviews: [],
        averageRating: 0,
        approved: true,
      },
    ]);

    // 8. إدخال الرسائل (Massages)
    await Massage.create([
      {
        from: managers[0]._id,
        fromModel: "manager",
        to: markets[0]._id,
        toModel: "market",
        content:
          "مرحباً بك في منصة السوق، تم تفعيل حساب متجرك بنجاح وننتظر رفع المنتجات.",
        read: true,
      },
      {
        from: reps[0]._id,
        fromModel: "representative",
        to: managers[0]._id,
        toModel: "manager",
        content: "تم تحديث الموقع الجغرافي وأنا جاهز لاستلام الشحنات الجديدة.",
        read: false,
      },
    ]);

    // 9. إدخال المهمات (Missions)
    await Mission.create([
      {
        representative: reps[0]._id,
        market: markets[0]._id,
        manger: managers[0]._id,
        products: [
          { product: products[0]._id, quantity: 5 },
          { product: products[1]._id, quantity: 2 },
        ],
        complete: false,
        approved: true,
      },
    ]);

    // 10. إدخال الطلبات (Orders)
    await Order.create([
      {
        client: "عبد الله زكي",
        phone: "01229988776",
        address: "١٢ شارع التحرير، الدقي، الجيزة",
        product: products[0]._id,
        quantity: 2,
        totalAmount: 700, // 350 * 2
        market: markets[0]._id,
        representative: reps[0]._id,
        approved: true,
        notes: "يرجى الاتصال قبل الوصول بنصف ساعة",
      },
    ]);

    console.log("Database seeded with fake data successfully! 🌱");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
