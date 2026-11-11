
const productService = require("../services/productService");

const searchProducts = async (req, res) => {
  const { query, category } = req.query;

  const products = await productService.searchProducts({
    query,
    category,
  });

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
    source: "MOCK",
    notice: "These are sample development products, not real retailer listings.",
  });
};

module.exports = {
  searchProducts,
};
