const optimizeCart = (products, budgetMinor, preferences = []) => {
  if (!Number.isSafeInteger(budgetMinor) || budgetMinor <= 0) {
    return [];
  }

  const MAX_SEARCH_STATES = 20000;

  const validProducts = products.filter(
    (product) =>
      Number.isSafeInteger(product.priceMinor) &&
      product.priceMinor > 0 &&
      product.priceMinor <= budgetMinor,
  );

  const preferenceWords = preferences
    .filter((item) => typeof item === "string")
    .join(" ")
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word.length > 2);

  let bestCombination = [];
  let bestTotal = 0;
  let bestScore = -1;
  let visitedStates = 0;

  const search = (index, selected, total, score) => {
    if (visitedStates >= MAX_SEARCH_STATES) return;

    visitedStates++;

    if (index === validProducts.length) {
      if (score > bestScore || (score === bestScore && total > bestTotal)) {
        bestScore = score;
        bestTotal = total;
        bestCombination = [...selected];
      }
      return;
    }

    search(index + 1, selected, total, score);

    if (visitedStates >= MAX_SEARCH_STATES) return;

    const product = validProducts[index];

    const productText =
      `${product.name || ""} ${product.description || ""}`.toLowerCase();

    const preferenceMatches = preferenceWords.filter((word) =>
      productText.includes(word),
    ).length;

    const productScore = (product.rating || 0) + preferenceMatches;

    for (let quantity = 1; quantity <= 10; quantity++) {
      const itemTotal = product.priceMinor * quantity;

      if (!Number.isSafeInteger(itemTotal) || total + itemTotal > budgetMinor) {
        break;
      }

      search(
        index + 1,
        [...selected, { ...product, quantity }],
        total + itemTotal,
        score + productScore * quantity,
      );

      if (visitedStates >= MAX_SEARCH_STATES) break;
    }
  };

  search(0, [], 0, 0);

  return bestCombination;
};

module.exports = {
  optimizeCart,
};
