const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const generateToken = (user) => {
  const jti = crypto.randomUUID();

  const token = jwt.sign(
    {
      id: user._id.toString(),
      email: user.email,
      jti,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "3d",
      algorithm: "HS256",
    }
  );

  return { token, jti };
};

module.exports = generateToken;