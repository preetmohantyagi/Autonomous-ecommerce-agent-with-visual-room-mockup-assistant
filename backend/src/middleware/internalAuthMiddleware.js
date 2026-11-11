
const crypto = require("crypto");

const internalAuthMiddleware = (req, res, next) => {
  const receivedKey = req.get("X-Internal-Key");
  const expectedKey = process.env.INTERNAL_API_KEY;

  if (!receivedKey || !expectedKey) {
    return res.status(401).json({
      success: false,
      code: "UNAUTHORIZED",
      message: "Internal authentication failed",
    });
  }

  const receivedBuffer = Buffer.from(receivedKey);
  const expectedBuffer = Buffer.from(expectedKey);

  if (
    receivedBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
  ) {
    return res.status(401).json({
      success: false,
      code: "UNAUTHORIZED",
      message: "Internal authentication failed",
    });
  }

  next();
};

module.exports = internalAuthMiddleware;
