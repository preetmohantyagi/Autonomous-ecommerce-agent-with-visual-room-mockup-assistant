
const MockProvider = require("../providers/MockProvider");
const productCache = require("./productCache");

const searchProducts = async ({ query, category }) => {
  const products = await MockProvider.searchProducts({
    query,
    category,
  });

  // Store verified provider results in cache
  products.forEach((product) => {
    productCache.setProduct(product);
  });

  return products;
};

const getProductById = (productId) => {
  return productCache.getProduct(productId);
};

module.exports = {
  searchProducts,
  getProductById,
};
