
const { z } = require("zod");

const addItemSchema = z.object({
  body: z.object({
    productId: z.string().min(1, "Product ID is required"),
    quantity: z.coerce.number().int().min(1).max(10).default(1),
  }),
});

module.exports = {
  addItemSchema,
};
