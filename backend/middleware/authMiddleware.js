const jwt = require("jsonwebtoken");

const extractToken = (req) => {
  const header = req.header("Authorization");
  if (!header) return null;
  const parts = header.trim().split(/\s+/);
  if (parts.length !== 2) return null;
  if (parts[0].toLowerCase() !== "bearer") return null;
  return parts[1];
};

const checkRole = (allowedRoles) => (req, res, next) => {
  if (!req.user || !req.user.role || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ message: "Forbidden: insufficient role" });
  }
  next();
};

const isUser = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "user") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمستخدم " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمستخدم " });
  }
};

const checkAuth = async (req, res) => {
  const token = extractToken(req);
  if (!token) {
    req.isAuthenticated = false;
    return res.status(401).json({ message: "يرجي تسجيل الدخول" });
  }
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    req.isAuthenticated = true;
    return res.json(decoded.role);
  } catch (error) {
    req.isAuthenticated = false;
    return res.status(401).json({ message: "جلسة غير صالحة" });
  }
};

const isAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمستخدم " });
  }
};

const isManger = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "manger" || decoded.role == "admin") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمدير " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمدير " });
  }
};

const isRep = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "representative") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمندوب " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمندوب " });
  }
};

const isMarket = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "market") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمدير " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمدير " });
  }
};

const isMarketOrRep = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "market" || decoded.role == "representative") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمندوب او متجر " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمندوب او متجر " });
  }
};

const isRepOrUserOrManger = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (
      decoded.role == "representative" ||
      decoded.role == "user" ||
      decoded.role == "manger" ||
      decoded.role == "admin"
    ) {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمندوب او مستخدم " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمندوب او مستخدم " });
  }
};

const verifyMassage = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return res.status(401).send("يرجي تسجيل الدخول  ");
  try {
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role == "representative" || decoded.role == "manger") {
      req.user = decoded;
      next();
    } else {
      return res.status(403).send({ message: "الرجاء تسجيل الدخول كمندوب او مدير " });
    }
  } catch (error) {
    return res.status(401).send({ message: "الرجاء تسجيل الدخول كمندوب او مدير " });
  }
};

module.exports = {
  isUser,
  isAuth,
  isRep,
  checkAuth,
  isMarket,
  isManger,
  isRepOrUserOrManger,
  verifyMassage,
  isMarketOrRep,
  checkRole,
  extractToken,
};
