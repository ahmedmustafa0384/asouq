const request = require("supertest");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const createApp = () => {
  const app = express();
  app.use(helmet());
  const allowedOrigins = ["http://localhost:5173", "http://localhost:3000"];
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
    })
  );
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 2,
    message: { message: "Too many requests" },
  });
  app.post("/auth/login", authLimiter, (req, res) => res.status(200).json({ ok: true }));
  app.get("/test", (req, res) => res.status(200).json({ ok: true }));
  return app;
};

describe("Security Hardening Isolated Middleware Tests", () => {
  const app = createApp();

  it("should include helmet security headers", async () => {
    const res = await request(app).get("/test");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("should enforce rate limiting on auth endpoints", async () => {
    const agent = request(app);
    await agent.post("/auth/login");
    await agent.post("/auth/login");
    const res = await agent.post("/auth/login");
    expect(res.status).toBe(429);
  });

  it("should allow allowed CORS origins", async () => {
    const res = await request(app)
      .get("/test")
      .set("Origin", "http://localhost:5173");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  it("should reject disallowed CORS origins", async () => {
    const res = await request(app)
      .get("/test")
      .set("Origin", "http://malicious.com");
    expect(res.status).toBe(500);
  });
});
