const jwt = require("jsonwebtoken");
const {
  isUser,
  isManger,
  isRep,
  isMarket,
  isMarketOrRep,
  isRepOrUserOrManger,
  verifyMassage,
  isAuth,
  checkRole,
  extractToken,
} = require("../middleware/authMiddleware");

jest.mock("jsonwebtoken");

const makeRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

const makeReq = (headerValue) => ({
  header: jest.fn().mockReturnValue(headerValue),
});

const runMiddleware = async (middleware, headerValue) => {
  const req = makeReq(headerValue);
  const res = makeRes();
  const next = jest.fn();
  await middleware(req, res, next);
  return { req, res, next };
};

describe("extractToken", () => {
  it("returns null when no Authorization header", () => {
    expect(extractToken(makeReq(undefined))).toBeNull();
  });

  it("returns null for malformed header", () => {
    expect(extractToken(makeReq("nobearer"))).toBeNull();
    expect(extractToken(makeReq("Bearer"))).toBeNull();
    expect(extractToken(makeReq("Bearer a b"))).toBeNull();
  });

  it("accepts lowercase bearer", () => {
    expect(extractToken(makeReq("bearer abc.def.ghi"))).toBe("abc.def.ghi");
  });

  it("extracts token from Bearer header", () => {
    expect(extractToken(makeReq("Bearer abc.def.ghi"))).toBe("abc.def.ghi");
  });
});

describe("role middlewares return 403 on wrong role", () => {
  const middlewares = [
    ["isUser", isUser, ["user"]],
    ["isManger", isManger, ["manger", "admin"]],
    ["isRep", isRep, ["representative"]],
    ["isMarket", isMarket, ["market"]],
    ["isMarketOrRep", isMarketOrRep, ["market", "representative"]],
    [
      "isRepOrUserOrManger",
      isRepOrUserOrManger,
      ["representative", "user", "manger", "admin"],
    ],
    ["verifyMassage", verifyMassage, ["representative", "manger"]],
  ];

  test.each(middlewares)("%s returns 403 for wrong role", async (name, mw, allowed) => {
    jwt.verify.mockImplementation(() => ({ role: "guest" }));
    const { res, next } = await runMiddleware(mw, "Bearer valid.token");
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test.each(middlewares)("%s calls next for allowed role", async (name, mw, allowed) => {
    jwt.verify.mockImplementation(() => ({ role: allowed[0] }));
    const { res, next } = await runMiddleware(mw, "Bearer valid.token");
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});

describe("role middlewares return 401 on missing/invalid token", () => {
  it("isUser returns 401 when no token", async () => {
    const { res, next } = await runMiddleware(isUser, undefined);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("isUser returns 401 on malformed JWT", async () => {
    jwt.verify.mockImplementation(() => {
      throw new Error("invalid token");
    });
    const { res, next } = await runMiddleware(isUser, "Bearer not.a.real.token");
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it("isUser returns 403 when role claim missing", async () => {
    jwt.verify.mockImplementation(() => ({}));
    const { res, next } = await runMiddleware(isUser, "Bearer valid.token");
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("checkRole helper", () => {
  it("returns 403 when req.user missing", async () => {
    const mw = checkRole(["admin"]);
    const req = makeReq("Bearer x");
    const res = makeRes();
    const next = jest.fn();
    await mw(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 403 when role not allowed", async () => {
    const mw = checkRole(["admin"]);
    const req = makeReq("Bearer x");
    req.user = { role: "user" };
    const res = makeRes();
    const next = jest.fn();
    await mw(req, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next when role allowed", async () => {
    const mw = checkRole(["admin", "manger"]);
    const req = makeReq("Bearer x");
    req.user = { role: "manger" };
    const res = makeRes();
    const next = jest.fn();
    await mw(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });
});
