const request = require("supertest");
const app = require("../app");
const jwt = require("jsonwebtoken");

describe("Validation & Centralized Error Handling Tests", () => {
  const secret = process.env.JWT_SECRET || "testsecret";

  const generateToken = (payload) => {
    return jwt.sign(payload, secret, { expiresIn: "1h" });
  };

  describe("Invalid ObjectId params", () => {
    it("should return 400 for invalid product ID on updateProduct", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "market" });
      const res = await request(app)
        .patch("/product/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it("should return 400 for invalid product ID on deleteProduct", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "market" });
      const res = await request(app)
        .delete("/product/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it("should return 400 for invalid order ID on approveOrder", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "manger" });
      const res = await request(app)
        .put("/order/approve/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it("should return 400 for invalid order ID on deleteOrder", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "manger" });
      const res = await request(app)
        .delete("/order/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it("should return 400 for invalid mission ID on deleteMission", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "manger" });
      const res = await request(app)
        .delete("/mission/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });

    it("should return 400 for invalid mission ID on updateMissionStatus", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "manger" });
      const res = await request(app)
        .patch("/mission/invalid-id/complete")
        .set("Authorization", `Bearer ${token}`);
      expect(res.status).toBe(400);
    });
  });

  describe("Invalid/malformed payloads", () => {
    it("should return 400 for createOrder with missing required fields", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "user" });
      const res = await request(app)
        .post("/order")
        .set("Authorization", `Bearer ${token}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it("should return 400 for createOrder with invalid productId", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "user" });
      const res = await request(app)
        .post("/order")
        .set("Authorization", `Bearer ${token}`)
        .send({ productId: "invalid-id", quantity: 1, phone: "123", address: "addr" });
      expect(res.status).toBe(400);
    });

    it("should return 400 for createOrder with non-positive quantity", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "user" });
      const res = await request(app)
        .post("/order")
        .set("Authorization", `Bearer ${token}`)
        .send({ productId: "123456789012345678901234", quantity: 0, phone: "123", address: "addr" });
      expect(res.status).toBe(400);
    });
  });

  describe("Centralized error handler stack trace masking", () => {
    it("should not leak stack traces in non-development mode", async () => {
      const token = generateToken({ id: "123456789012345678901234", role: "market" });
      const res = await request(app)
        .patch("/product/invalid-id")
        .set("Authorization", `Bearer ${token}`);
      expect(res.body.stack).toBeUndefined();
      expect(res.status).toBe(400);
    });
  });
});
