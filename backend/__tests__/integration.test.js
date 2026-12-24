const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");

describe("Security & Authorization Integration Tests", () => {
  const secret = process.env.JWT_SECRET || "testsecret";

  const generateToken = (payload) => {
    return jwt.sign(payload, secret, { expiresIn: "1h" });
  };

  it("should return 401 when accessing protected route without token", async () => {
    const res = await request(app).get("/product/approved/true");
    expect(res.status).toBe(401);
  });

  it("should return 403 when accessing admin/manager route with user role", async () => {
    const userToken = generateToken({ id: "123", role: "user" });
    const res = await request(app)
      .get("/mission/manger")
      .set("Authorization", `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  it("should return 403 when accessing manager route with representative role", async () => {
    const repToken = generateToken({ id: "123", role: "representative" });
    const res = await request(app)
      .put("/order/approve/123456789012345678901234")
      .set("Authorization", `Bearer ${repToken}`);
    expect(res.status).toBe(403);
  });
});
