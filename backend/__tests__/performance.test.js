const { escapeRegex, paginate } = require("../utils/pagination");

describe("escapeRegex", () => {
  it("should escape special regex characters", () => {
    expect(escapeRegex("a+b")).toBe("a\\+b");
    expect(escapeRegex("a.b")).toBe("a\\.b");
    expect(escapeRegex("a*b")).toBe("a\\*b");
    expect(escapeRegex("a?b")).toBe("a\\?b");
    expect(escapeRegex("a^b")).toBe("a\\^b");
    expect(escapeRegex("a$b")).toBe("a\\$b");
    expect(escapeRegex("a{b}")).toBe("a\\{b\\}");
    expect(escapeRegex("a(b)")).toBe("a\\(b\\)");
    expect(escapeRegex("a|b")).toBe("a\\|b");
    expect(escapeRegex("a[b]")).toBe("a\\[b\\]");
    expect(escapeRegex("a\\b")).toBe("a\\\\b");
  });

  it("should leave normal alphanumeric strings unchanged", () => {
    expect(escapeRegex("helloWorld123")).toBe("helloWorld123");
  });

  it("should return non-string input unchanged", () => {
    expect(escapeRegex(null)).toBeNull();
    expect(escapeRegex(123)).toBe(123);
    expect(escapeRegex(undefined)).toBeUndefined();
  });
});

describe("paginate", () => {
  it("should return default page and limit when no params provided", () => {
    const result = paginate({});
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.skip).toBe(0);
  });

  it("should parse page and limit from query", () => {
    const result = paginate({ page: "3", limit: "10" });
    expect(result.page).toBe(3);
    expect(result.limit).toBe(10);
    expect(result.skip).toBe(20);
  });

  it("should clamp limit to MAX_LIMIT (100)", () => {
    const result = paginate({ page: "1", limit: "999" });
    expect(result.limit).toBe(100);
  });

  it("should clamp page to minimum 1", () => {
    const result = paginate({ page: "0", limit: "10" });
    expect(result.page).toBe(1);
    expect(result.skip).toBe(0);
  });

  it("should treat limit 0 as invalid and fall back to default", () => {
    const result = paginate({ page: "1", limit: "0" });
    expect(result.limit).toBe(20);
  });

  it("should handle non-numeric page/limit gracefully", () => {
    const result = paginate({ page: "abc", limit: "xyz" });
    expect(result.page).toBe(1);
    expect(result.limit).toBe(20);
    expect(result.skip).toBe(0);
  });
});
