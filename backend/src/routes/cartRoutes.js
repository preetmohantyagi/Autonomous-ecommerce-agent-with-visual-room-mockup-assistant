const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const {
  optimizeCartSchema,
  updateCartItemSchema,
} = require("../validators/cartValidators");
const csrfMiddleware = require("../middleware/csrfMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const asyncHandler = require("../utils/asyncHandler");

const cartController = require("../controllers/cartController");
const { addItemSchema } = require("../validators/cartValidators");

router.use(authMiddleware);

router.get("/", asyncHandler(cartController.getCart));

router.post(
  "/items",
  csrfMiddleware,
  validateMiddleware(addItemSchema),
  asyncHandler(cartController.addItem),
);
router.post(
  "/optimize",
  csrfMiddleware,
  validateMiddleware(optimizeCartSchema),
  asyncHandler(cartController.optimizeCart),
);
router.patch(
  "/approve",
  csrfMiddleware,
  asyncHandler(cartController.approveCart),
);

router.patch(
  "/:productId",
  csrfMiddleware,
  validateMiddleware(updateCartItemSchema),
  asyncHandler(cartController.updateCartItem),
);
router.delete(
  "/clear",
  csrfMiddleware,
  asyncHandler(cartController.clearUserCart),
);
router.delete(
  "/:productId",
  csrfMiddleware,
  asyncHandler(cartController.removeItem),
);
router.post(
  "/visualize",
  csrfMiddleware,
  asyncHandler(cartController.requestVisualization)
);
router.get("/summary", asyncHandler(cartController.getCartSummary));

module.exports = router;
