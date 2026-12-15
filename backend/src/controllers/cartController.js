const cartService = require("../services/cartService");
const Cart = require("../models/Cart");
const createError = require("../utils/createError");
const {
  optimizeUserCart,
  approveUserCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
} = require("../services/cartService");
const {
  getCartSummary: getCartSummaryService,
} = require("../services/cartService");

const addItem = async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await cartService.addItemToCart(
    req.user.id,
    productId,
    quantity,
  );

  res.status(200).json({
    success: true,
    message: "Product added to cart",
    data: cart,
  });
};

const getCart = async (req, res) => {
  const cart = await cartService.getUserCart(req.user.id);

  res.status(200).json({
    success: true,
    data: cart,
  });
};
const optimizeCart = async (req, res) => {
  const cart = await optimizeUserCart(
    req.user.id,
    req.body.budgetMinor,
    req.body.preferences || [],
  );

  res.status(200).json({
    success: true,
    cart,
  });
};

const approveCart = async (req, res) => {
  const cart = await approveUserCart(req.user.id);

  res.status(200).json({
    success: true,
    message: "Cart approved successfully.",
    cart,
  });
};
const updateCartItem = async (req, res) => {
  const cart = await updateCartItemQuantity(
    req.user.id,
    req.params.productId,
    req.body.quantity,
  );

  res.status(200).json({
    success: true,
    cart,
  });
};

const removeItem = async (req, res) => {
  const cart = await removeCartItem(req.user.id, req.params.productId);

  res.status(200).json({
    success: true,
    message: "Item removed successfully.",
    cart,
  });
};
const clearUserCart = async (req, res) => {
  const cart = await clearCart(req.user.id);

  res.status(200).json({
    success: true,
    message: "Cart cleared successfully.",
    cart,
  });
};
const getCartSummary = async (req, res) => {
  const summary = await getCartSummaryService(req.user.id);
  res.status(200).json({ success: true, data: summary });
};

const requestVisualization = async (req, res) => {
  const cart = await Cart.findOne({
    user: req.user.id,
    status: "DRAFT",
  });

  if (!cart || cart.items.length === 0) {
    throw createError(400, "Cart is empty.");
  }

  cart.visualization.status = "PENDING";
  await cart.save();

  res.status(200).json({
    success: true,
    message: "Visualization request created.",
    cart,
  });
};
module.exports = {
  addItem,
  getCart,
  approveCart,
  updateCartItem,
  removeItem,  
  removeCartItem,
  clearUserCart,
  requestVisualization,
  optimizeCart,
  getCartSummary,
};
