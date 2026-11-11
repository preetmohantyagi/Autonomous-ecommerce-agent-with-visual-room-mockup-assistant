const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const createError = require("../utils/createError");

const registerUser = async ({ fullName, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw createError(409, "Email already registered", "EMAIL_EXISTS");
  }

  const user = await User.create({
    fullName,
    email,
    password,
  });

  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw createError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }

  const { token, jti } = generateToken(user);

  return {
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
    },
    token,
    jti,
  };
};

module.exports = {
  registerUser,
  loginUser,
};