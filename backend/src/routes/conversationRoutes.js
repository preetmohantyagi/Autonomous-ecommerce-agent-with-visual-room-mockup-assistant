
const express = require("express");

const router = express.Router();

const conversationController = require("../controllers/conversationController");
const authMiddleware = require("../middleware/authMiddleware");
const asyncHandler = require("../utils/asyncHandler");
const csrfMiddleware = require("../middleware/csrfMiddleware")

router.use(authMiddleware);


router.post(
  "/",
  csrfMiddleware,
  asyncHandler(conversationController.createConversation)
);


router.get(
  "/",
  asyncHandler(conversationController.getConversations)
);

router.get(
  "/:id",
  asyncHandler(conversationController.getConversation)
);

module.exports = router;
