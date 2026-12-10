const jwt = require("jsonwebtoken");
const TokenBlacklist = require("../models/TokenBlacklist");

const authMiddleware = async (req, res, next) => {
  try {
    const authorization = req.get("Authorization") || "";
    const bearerToken = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : null;
    const token = bearerToken || req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const blacklistedToken = await TokenBlacklist.findOne({
      jti: decoded.jti,
    });

    if (blacklistedToken) {
      return res.status(401).json({
        success: false,
        code: "TOKEN_REVOKED",
        message: "Session expired. Please login again.",
      });
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      jti: decoded.jti,
      exp: decoded.exp,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid or expired token",
    });
  }
};

module.exports = authMiddleware;
