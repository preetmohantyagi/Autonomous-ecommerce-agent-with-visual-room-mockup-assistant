const calculateProductScore = (product, preferences = [], budgetMinor = 0) => {
  const preferenceText = preferences.join(" ").toLowerCase();

  const productText = `${product.name} ${product.description}`.toLowerCase();

  const preferenceScore = preferenceText
    ? (preferenceText
        .split(" ")
        .filter((word) => word.length > 2 && productText.includes(word))
        .length /
        Math.max(
          preferenceText.split(" ").filter((word) => word.length > 2).length,
          1,
        )) *
      100
    : 0;

  const ratingScore = ((product.rating || 0) / 5) * 100;
  const reviews = product.reviews || [];

  const sentimentScore = reviews.length
    ? (reviews.filter((review) =>
        /good|great|excellent|best|love|amazing/i.test(review),
      ).length /
        reviews.length) *
      100
    : 50;

  const budgetScore = product.priceMinor <= budgetMinor ? 100 : 0;

  const valueScore =
    budgetMinor > 0 && product.priceMinor > 0
      ? Math.min(
          ((product.rating || 0) / 5) *
            (budgetMinor / product.priceMinor) *
            100,
          100,
        )
      : 0;
  const weights = {
    sentiment: 0.15,
    preference: preferences.length > 0 ? 0.3 : 0,
    budget: budgetMinor > 0 ? 0.2 : 0,
    rating: 0.2,
    value: budgetMinor > 0 ? 0.15 : 0,
  };

  const totalWeight = Object.values(weights).reduce(
    (sum, weight) => sum + weight,
    0,
  );

  const finalScore =
    totalWeight > 0
      ? (preferenceScore * weights.preference +
          budgetScore * weights.budget +
          ratingScore * weights.rating +
          valueScore * weights.value +
          sentimentScore * weights.sentiment) /
        totalWeight
      : 0;

  return {
    preferenceScore,
    ratingScore,
    budgetScore,
    valueScore,
    finalScore,
    sentimentScore,
  };
};

const rankProducts = (products, preferences = [], budgetMinor = 0) => {
  return products
    .map((product) => {
      const scores = calculateProductScore(product, preferences, budgetMinor);

      return {
        ...product,
        scores,
      };
    })
    .sort((a, b) => b.scores.finalScore - a.scores.finalScore);
};

const compareProducts = (products) => {
  return products
    .map((product) => ({
      ...product,
      comparison: {
        priceMinor: product.priceMinor,
        rating: product.rating || 0,
        preferenceScore: product.scores?.preferenceScore || 0,
        sentimentScore: product.scores?.sentimentScore || 0,
        valueScore: product.scores?.valueScore || 0,
        finalScore: product.scores?.finalScore || 0,
      },
    }))
    .sort((a, b) => b.comparison.finalScore - a.comparison.finalScore);
};

module.exports = {
  calculateProductScore,
  rankProducts,
  compareProducts,
};
