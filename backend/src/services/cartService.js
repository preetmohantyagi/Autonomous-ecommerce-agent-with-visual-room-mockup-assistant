
const Cart = require("../models/Cart");
const productService = require("./productService");
const createError = require("../utils/createError");

const addItemToCart = async (userId, productId, quantity = 1) => {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw createError(
      400,
      "Quantity must be between 1 and 10.",
      "INVALID_QUANTITY"
    );
  }

  const product = productService.getProductById(productId);

  if (!product) {
    throw createError(
      410,
      "Product not found or expired. Please search again.",
      "PRODUCT_EXPIRED"
    );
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

  const existingItem = cart.items.find(
    (item) => item.productId === productId
  );

  if (existingItem) {
    if (existingItem.quantity + quantity > 10) {
      throw createError(
        400,
        "Maximum quantity per product is 10.",
        "MAX_QUANTITY_EXCEEDED"
      );
    }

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
