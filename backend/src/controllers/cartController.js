
const cartService = require("../services/cartService");

const addItem = async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await cartService.addItemToCart(
    req.user.id,
    productId,
    quantity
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

module.exports = {
  addItem,
  getCart,
};
