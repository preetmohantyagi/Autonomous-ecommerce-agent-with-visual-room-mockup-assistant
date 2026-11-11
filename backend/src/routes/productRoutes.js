
const express = require("express");

const router = express.Router();

const productController = require("../controllers/productController");
const validateMiddleware = require("../middleware/validateMiddleware");
const asyncHandler = require("../utils/asyncHandler");

const { searchProductsSchema } = require("../validators/productValidators");

router.get(
  "/search",
  validateMiddleware(searchProductsSchema),
  asyncHandler(productController.searchProducts)
);

module.exports = router;
