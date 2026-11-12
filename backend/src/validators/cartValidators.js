const { z } = require("zod");

const addItemSchema = z.object({
  body: z.object({
    productId: z.string().min(1, "Product ID is required"),
    quantity: z.coerce.number().int().min(1).max(10).default(1),
  }),
});

const optimizeCartSchema = z.object({
  body: z.object({
    budgetMinor: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    preferences: z.array(z.string().trim().max(50)).max(20).optional(),
  }),
});

const updateCartItemSchema = z.object({
  params: z.object({
    productId: z.string().min(1),
  }),
  body: z.object({
    quantity: z.number().int().min(1).max(10),
  }),
});
module.exports = {
  addItemSchema,
  optimizeCartSchema,
  updateCartItemSchema
};
