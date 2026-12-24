const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

jest.mock("../model/userModel", () => ({
  findOne: jest.fn(),
}));
jest.mock("bcrypt", () => ({ compare: jest.fn() }));
jest.mock("jsonwebtoken", () => ({ sign: jest.fn() }));
jest.mock("../utils/sendEmail", () => jest.fn());
jest.mock("../utils/resetUrl", () => ({
  buildResetUrl: jest.fn((token) => `http://localhost:5173/reset/${token}`),
}));

const User = require("../model/userModel");
const sendEmail = require("../utils/sendEmail");
const { buildResetUrl } = require("../utils/resetUrl");
const { login, forgotPassword } = require("../controllers/userController");

const makeRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("login", () => {
  it("returns 200 with user and token for valid credentials", async () => {
    const user = { _id: "1", email: "a@b.com", role: "user", toObject: () => ({}) };
    User.findOne.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("fake-token");

    const req = { body: { email: "a@b.com", password: "secret123" } };
    const res = makeRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: "fake-token" }));
  });

  it("returns 404 when user not found", async () => {
    User.findOne.mockResolvedValue(null);

    const req = { body: { email: "a@b.com", password: "secret123" } };
    const res = makeRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "user not found" });
  });

  it("returns 401 for invalid credentials", async () => {
    const user = { _id: "1", email: "a@b.com", role: "user" };
    User.findOne.mockResolvedValue(user);
    bcrypt.compare.mockResolvedValue(false);

    const req = { body: { email: "a@b.com", password: "wrong" } };
    const res = makeRes();

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
  });

  it("returns 500 on DB failure", async () => {
    User.findOne.mockRejectedValue(new Error("db down"));

    const req = { body: { email: "a@b.com", password: "secret123" } };
    const res = makeRes();
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await login(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ message: "Something went wrong" }),
    );
    errorSpy.mockRestore();
  });

  describe("forgotPassword", () => {
    it("returns 200 for valid request with existing user", async () => {
      const user = { _id: "1", email: "a@b.com", name: "Ahmed" };
      User.findOne.mockResolvedValue(user);
      jwt.sign.mockReturnValue("fake-token");
      sendEmail.mockResolvedValue({});

      const req = { body: { email: "a@b.com" } };
      const res = makeRes();

      await forgotPassword(req, res);

      expect(buildResetUrl).toHaveBeenCalledWith("fake-token", "/reset-password/user");
      expect(sendEmail).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        message: "رابط تحديث كلمة السر تم ارساله الي بريدك",
      });
    });

    it("does not leak user existence when user is missing", async () => {
      User.findOne.mockResolvedValue(null);

      const req = { body: { email: "unknown@b.com" } };
      const res = makeRes();

      await forgotPassword(req, res);

      expect(jwt.sign).not.toHaveBeenCalled();
      expect(sendEmail).not.toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        message: "رابط تحديث كلمة السر تم ارساله الي بريدك",
      });
    });

    it("returns 500 JSON on SMTP failure without hanging", async () => {
      const user = { _id: "1", email: "a@b.com", name: "Ahmed" };
      User.findOne.mockResolvedValue(user);
      jwt.sign.mockReturnValue("fake-token");
      sendEmail.mockRejectedValue(new Error("SMTP down"));

      const req = { body: { email: "a@b.com" } };
      const res = makeRes();

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: "فشل إرسال رابط إعادة تعيين كلمة المرور",
      });
    });

    it("returns 500 JSON on DB failure", async () => {
      User.findOne.mockRejectedValue(new Error("db down"));

      const req = { body: { email: "a@b.com" } };
      const res = makeRes();

      await forgotPassword(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ message: "Something went wrong" });
    });
  });
});
