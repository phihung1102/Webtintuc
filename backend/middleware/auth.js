const jwt = require("jsonwebtoken");
const secretKey = "your_secret_key";

// Middleware xác thực JWT
const authMiddleware = (req, res, next) => {
  const authHeader = req.header("Authorization");
  if (!authHeader) return res.status(401).json({ error: "Chưa đăng nhập" });

  const token = authHeader.split(" ")[1]; // Bearer <token>
  if (!token || token === "null" || token === "undefined") {
    return res.status(401).json({ error: "Token không hợp lệ" });
  }

  try {
    const payload = jwt.verify(token, secretKey);
    req.user = payload; // id + role
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token không hợp lệ hoặc hết hạn" });
  }
};

// Middleware phân quyền
const permit = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: "Không có quyền truy cập" });
  }
  next();
};

module.exports = { authMiddleware, permit, secretKey };
