const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "My_Secret_key_Is_GraphQL";

// Better email validation
const isEmail = (email) => {
  return typeof email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

// Generate incremental ID safely
const generateId = (arr) => {
  const nextId = arr.length ? Math.max(...arr.map((i) => Number(i.id))) + 1 : 1;
  return String(nextId);
};

/**
 * listData: filter + sort + paginate
 */
function listData(
  items,
  {
    filterKey,
    filterValue,
    sortBy,
    sortOrder = "ASC",
    page = 1,
    limit = 5,
  } = {}
) {
  let result = [...items];

  // Filtering
  if (filterKey && filterValue != null) {
    const filter = String(filterValue).toLowerCase();
    result = result.filter((item) =>
      String(item[filterKey] || "").toLowerCase().includes(filter)
    );
  }

  // Sorting
  if (sortBy) {
    result.sort((a, b) => {
      if (a[sortBy] < b[sortBy]) return sortOrder === "ASC" ? -1 : 1;
      if (a[sortBy] > b[sortBy]) return sortOrder === "ASC" ? 1 : -1;
      return 0;
    });
  }

  // Pagination
  const totalItems = result.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const start = (page - 1) * limit;
  const paginated = result.slice(start, start + limit);

  return {
    data: paginated,
    page,
    limit,
    totalItems,
    totalPages,
  };
}

// JWT Helpers
const signToken = (payload) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return { error: "Invalid or expired token" };
  }
};

module.exports = {
  isEmail,
  generateId,
  listData,
  signToken,
  verifyToken,
};