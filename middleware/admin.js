const jwt = require("jsonwebtoken");
const { JWT_ADMIN_PASSWORD } = require("../config");

function adminMiddleware(req, res, next) {
  try {
    const token = req.headers["token"] || req.header("token");
    if (!token) return res.status(401).json({ message: "Token missing" });
    const decoded = jwt.verify(token, JWT_ADMIN_PASSWORD);

    if (decoded) {
      req.userId = decoded.userId;
      next();
    } else {
      res.status(403).json({
        message: "Invalid token",
      });
    }
  } catch (e) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
}
module.exports = {
  adminMiddleware: adminMiddleware,
};
