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

  const ratingScore = (product.rating / 5) * 100;
  const budgetScore = product.priceMinor <= budgetMinor ? 100 : 0;

  const valueScore = Math.min(
    (product.rating / 5) * (budgetMinor / product.priceMinor) * 100,
    100,
  );
  const weights = {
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
    (preferenceScore * weights.preference +
      budgetScore * weights.budget +
      ratingScore * weights.rating +
      valueScore * weights.value) /
    totalWeight;

  return {
    preferenceScore,
    ratingScore,
    budgetScore,
    valueScore,
    finalScore,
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

module.exports = {
  calculateProductScore,
  rankProducts
};
