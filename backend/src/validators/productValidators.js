
const { z } = require("zod");

const searchProductsSchema = z.object({
  query: z.object({
    query: z.string().trim().max(100).optional(),
    category: z.string().trim().max(50).optional(),
  }),
});

module.exports = {
  searchProductsSchema,
};
