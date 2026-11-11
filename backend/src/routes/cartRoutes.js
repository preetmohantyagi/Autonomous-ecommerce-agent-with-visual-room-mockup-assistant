
const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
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
  asyncHandler(cartController.addItem)
);

module.exports = router;
