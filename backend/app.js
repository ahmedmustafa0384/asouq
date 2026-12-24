const express = require("express");
const app = express();
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const errorHandler = require("./middleware/errorMiddleware");

dotenv.config();

app.use(helmet());

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "test" ? 5 : 100,
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/auth/user/login", authLimiter);
app.use("/auth/user/register", authLimiter);
app.use("/auth/user/forgot-password", authLimiter);

app.use("/auth/market/login", authLimiter);
app.use("/auth/market/register", authLimiter);
app.use("/auth/market/forgot-password", authLimiter);

app.use("/auth/representative/login", authLimiter);
app.use("/auth/representative/register", authLimiter);
app.use("/auth/representative/forgot-password", authLimiter);

app.use("/auth/manger/login", authLimiter);
app.use("/auth/manger/register", authLimiter);

app.use(express.json());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

const marketRouter = require("./router/marketRouter");
const representativeRouter = require("./router/representativeRouter");
const userRouter = require("./router/userRouter");
const mangerRouter = require("./router/mangerRouter");
const productRouter = require("./router/productRouter");
const missionRouter = require("./router/missionRouter");
const massageRouter = require("./router/massageRouter");
const orderRouter = require("./router/orderRouter");

app.use("/auth/market", marketRouter);
app.use("/auth/representative", representativeRouter);
app.use("/auth/user", userRouter);
app.use("/auth/manger", mangerRouter);
app.use("/product", productRouter);
app.use("/mission", missionRouter);
app.use("/massage", massageRouter);
app.use("/order", orderRouter);

app.use("/uploads", express.static("uploads"));

app.get("/health", async (req, res) => {
  const db = mongoose.connection;
  const isConnected = db.readyState === 1;

  if (!isConnected) {
    return res.status(503).json({ status: "unhealthy", database: "disconnected" });
  }

  try {
    await db.db.ping();
    res.json({ status: "healthy", database: "connected" });
  } catch (err) {
    res.status(503).json({ status: "unhealthy", database: "error", error: err.message });
  }
});

app.use(errorHandler);

module.exports = app;
