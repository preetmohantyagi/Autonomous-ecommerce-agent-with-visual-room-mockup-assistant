const products = [
  {
    id: "mock-laptop-001",
    name: "Sample Laptop",
    category: "laptop",
    description: "Sample laptop for development testing",
    priceMinor: 5500000,
    currency: "INR",
    rating: 4.2,
    image: "",
    retailer: "Mock Store",
    productUrl: "",
    reviews: [],
  },
  {
    id: "mock-phone-001",
    name: "Sample Smartphone",
    category: "smartphone",
    description: "Sample smartphone for development testing",
    priceMinor: 2500000,
    currency: "INR",
    rating: 4.0,
    image: "",
    retailer: "Mock Store",
    productUrl: "",
    reviews: [],
  },
  {
    id: "mock-headphones-001",
    name: "Sample Headphones",
    category: "headphones",
    description: "Sample wireless headphones for testing",
    priceMinor: 500000,
    currency: "INR",
    rating: 4.3,
    image: "",
    retailer: "Mock Store",
    productUrl: "",
    reviews: [],
  },
];

const searchProducts = async ({ query = "", category = "" }) => {
  const searchTerm = query.toLowerCase().trim();
  const categoryTerm = category.toLowerCase().trim();

  return products.filter((product) => {
    const matchesQuery =
      !searchTerm ||
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm);

    const matchesCategory =
      !categoryTerm || product.category.toLowerCase() === categoryTerm;

    return matchesQuery && matchesCategory;
  });
};

module.exports = {
  searchProducts,
};
