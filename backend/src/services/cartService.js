const Cart = require("../models/Cart");
const productService = require("./productService");
const { optimizeCart } = require("./cartOptimizerService");
const createError = require("../utils/createError");

const addItemToCart = async (userId, productId, quantity = 1) => {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw createError(
      400,
      "Quantity must be between 1 and 10.",
      "INVALID_QUANTITY",
    );
  }

  const product = productService.getProductById(productId);

  if (!product) {
    throw createError(
      410,
      "Product not found or expired. Please search again.",
      "PRODUCT_EXPIRED",
    );
  }

  let cart = await Cart.findOne({
    user: userId,
  }).sort({ createdAt: -1 });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      budgetMinor: 0,
    });
  }
  if (cart) {
    throw createError(
      400,
      "Approved cart cannot be modified.",
      "CART_ALREADY_APPROVED",
    );
  }

  const existingItem = cart.items.find((item) => item.productId === productId);

  if (existingItem) {
    if (existingItem.quantity + quantity > 10) {
      throw createError(
        400,
        "Maximum quantity per product is 10.",
        "MAX_QUANTITY_EXCEEDED",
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

  const updatedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
    },
    {
      $set: {
        items: cart.items,
      },
      $inc: {
        version: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return updatedCart;
};

const getUserCart = async (userId) => {
  return Cart.findOne({
    user: userId,
    status: "DRAFT",
  });
};
const getCartSummary = async (userId) => {
  const cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    return {
      itemCount: 0,
      totalMinor: 0,
      budgetMinor: 0,
      remainingMinor: 0,
    };
  }

  const totalMinor = cart.items.reduce(
    (total, item) => total + item.priceMinor * item.quantity,
    0,
  );

  return {
    itemCount: cart.items.reduce((total, item) => total + item.quantity, 0),
    totalMinor,
    budgetMinor: cart.budgetMinor,
    remainingMinor: cart.budgetMinor - totalMinor,
  };
};
const updateCartItemQuantity = async (userId, productId, quantity) => {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
    throw createError(400, "Quantity must be between 1 and 10.");
  }

  const cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    throw createError(404, "Draft cart not found.");
  }

  const item = cart.items.find((item) => item.productId === productId);

  if (!item) {
    throw createError(404, "Product not found in cart.");
  }

  item.quantity = quantity;

  const updatedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
    },
    {
      $set: {
        items: cart.items,
      },
      $inc: {
        version: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return updatedCart;
};

const optimizeUserCart = async (userId, budgetMinor, preferences = []) => {
  const products = await productService.searchProducts({});

  const optimizedItems = optimizeCart(products, budgetMinor, preferences);
  let cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    cart = await Cart.create({
      user: userId,
      items: [],
      budgetMinor,
    });
  }

  const optimizedCartItems = optimizedItems.map((product) => ({
    productId: product.id,
    name: product.name,
    image: product.image,
    retailer: product.retailer,
    productUrl: product.productUrl,
    priceMinor: product.priceMinor,
    quantity: product.quantity,
  }));

  const updatedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
    },
    {
      $set: {
        items: optimizedCartItems,
        budgetMinor,
      },
      $inc: {
        version: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return updatedCart;
};
const approveUserCart = async (userId) => {
  const cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    throw createError(404, "No draft cart found.", "CART_NOT_FOUND");
  }

  if (cart.items.length === 0) {
    throw createError(400, "Cannot approve an empty cart.", "EMPTY_CART");
  }

  const approvedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
      "items.0": { $exists: true },
    },
    {
      $set: { status: "APPROVED" },
      $inc: { version: 1 },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!approvedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return approvedCart;
};
const removeCartItem = async (userId, productId) => {
  const cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    throw createError(404, "Draft cart not found.");
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.productId === productId,
  );

  if (itemIndex === -1) {
    throw createError(404, "Product not found in cart.");
  }

  cart.items.splice(itemIndex, 1);

  const updatedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
    },
    {
      $set: {
        items: cart.items,
      },
      $inc: {
        version: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return updatedCart;
};
const clearCart = async (userId) => {
  c;
  const cart = await Cart.findOne({
    user: userId,
    status: "DRAFT",
  });

  if (!cart) {
    throw createError(404, "Draft cart not found.");
  }
  const updatedCart = await Cart.findOneAndUpdate(
    {
      _id: cart._id,
      user: userId,
      version: cart.version,
      status: "DRAFT",
    },
    {
      $set: {
        items: [],
      },
      $inc: {
        version: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updatedCart) {
    throw createError(
      409,
      "Cart was modified by another request. Please try again.",
      "CART_CONFLICT",
    );
  }

  return updatedCart;
};
module.exports = {
  addItemToCart,
  getUserCart,
  optimizeUserCart,
  approveUserCart,
  getCartSummary,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
};
