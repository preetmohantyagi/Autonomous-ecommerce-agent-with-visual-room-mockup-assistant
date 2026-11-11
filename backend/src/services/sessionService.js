const TokenBlacklist = require("../models/TokenBlacklist");
const createError = require("../utils/createError");

const logoutUser = async ({ jti, expiresAt }) => {
  if (!jti || !expiresAt) {
    throw createError(400, "Invalid session token", "INVALID_SESSION");
  }

  await TokenBlacklist.create({
    jti,
    expiresAt: new Date(expiresAt * 1000),
  });

  return {
    message: "Logged out successfully",
  };
};

module.exports = {
  logoutUser,
};