
const cache = new Map();

const CACHE_TTL = Number(process.env.PRODUCT_CACHE_TTL) || 1800000;

const setProduct = (product) => {
  cache.set(product.id, {
    data: product,
    expiresAt: Date.now() + CACHE_TTL,
  });
};

const getProduct = (productId) => {
  const cached = cache.get(productId);

  if (!cached) {
    return null;
  }

  if (Date.now() >= cached.expiresAt) {
    cache.delete(productId);
    return null;
  }

  return cached.data;
};

const deleteProduct = (productId) => {
  cache.delete(productId);
};

const clearCache = () => {
  cache.clear();
};

module.exports = {
  setProduct,
  getProduct,
  deleteProduct,
  clearCache,
};
