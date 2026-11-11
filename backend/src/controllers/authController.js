const authService = require("../services/authService");
const sessionService = require("../services/sessionService");
const generateToken = require("../utils/generateToken");
const {
  setAuthCookie,
  clearAuthCookie,
} = require("../utils/authCookies");

const register = async (req, res) => {
  const user = await authService.registerUser(req.body);

  res.status(201).json({
    success: true,
    data: user,
  });
};

const login = async (req, res) => {
  const result = await authService.loginUser(req.body);

  setAuthCookie(res, result.token);

  res.status(200).json({
    success: true,
    data: {
      user: result.user,
    },
  });
};

const logout = async (req, res) => {
  await sessionService.logoutUser({
    jti: req.user.jti,
    expiresAt: req.user.exp,
  });

  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    data: {
      message: "Logged out successfully",
    },
  });
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
};