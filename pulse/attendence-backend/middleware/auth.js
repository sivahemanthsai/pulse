const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "pulsetask-dev-secret-key";

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Session expired or invalid token. Please sign in again." });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Access denied. Only ${allowedRoles.join(" or ")} accounts can perform this action.`,
      });
    }
    return next();
  };
}

module.exports = {
  JWT_SECRET,
  requireAuth,
  requireRole,
};
