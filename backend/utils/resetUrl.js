const buildResetUrl = (token, path) => {
  const frontendUrl = process.env.FRONTEND_URL;
  if (!frontendUrl) {
    throw new Error("FRONTEND_URL is not configured");
  }
  let base;
  try {
    base = new URL(frontendUrl);
  } catch (error) {
    throw new Error("FRONTEND_URL is not a valid URL");
  }
  if (base.protocol !== "http:" && base.protocol !== "https:") {
    throw new Error("FRONTEND_URL must use http or https protocol");
  }
  return `${base.origin}${path}/${token}`;
};

module.exports = { buildResetUrl };
