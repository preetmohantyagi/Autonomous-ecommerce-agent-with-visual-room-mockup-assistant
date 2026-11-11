const Cart = require("../models/Cart");
const productService = require("./productService");
const createError = require("../utils/createError");

const addItemToCart = async (userId, productId, quantity = 1) => {
  const product = productService.getProductById(productId);

  if (!product) {
    throw createError(
      410,
      "Product not found or expired. Please search again.",
      "PRODUCT_EXPIRED",
    );
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw createError("Quantity must be between 1 and 10.", 400);
  }

  let cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      budgetMinor: 0,
    });
  }

  const existingItem = cart.items.find((item) => item.productId === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({
      productId: product.id,
      name: product.name,
      image: product.image,
      retailer: product.retailer,
      productUrl: product.productUrl,
      priceMinor: product.priceMinor,
      quantity,
    });
  }

  await cart.save();

  return cart;
};

const getUserCart = async (userId) => {
  return Cart.findOne({
    user: userId,
    status: "DRAFT",
  });
};

module.exports = {
  addItemToCart,
  getUserCart,
};
