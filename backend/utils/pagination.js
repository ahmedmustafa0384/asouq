const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Escape a user-supplied string for safe use in a RegExp / $regex query.
 * Prevents regex injection and ReDoS by escaping all special regex characters.
 */
const escapeRegex = (str) => {
  if (typeof str !== "string") return str;
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

/**
 * Parse and clamp pagination parameters from a query object.
 * Returns { page, limit, skip } with safe defaults and bounds.
 */
const paginate = (query) => {
  const page = Math.max(parseInt(query.page, 10) || DEFAULT_PAGE, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || DEFAULT_LIMIT, 1),
    MAX_LIMIT,
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

module.exports = {
  escapeRegex,
  paginate,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
};
