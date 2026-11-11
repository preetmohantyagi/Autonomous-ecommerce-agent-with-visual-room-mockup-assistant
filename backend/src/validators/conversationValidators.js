const { z } = require("zod");

const sendMessageSchema = z.object({
  body: z.object({
    message: z
      .string()
      .trim()
      .min(1, "Message cannot be empty")
      .max(2000, "Message cannot exceed 2000 characters"),
  }),
});

module.exports = {
  sendMessageSchema,
};