const validateMiddleware = require("../middleware/validateMiddleware");
const { sendMessageSchema } = require("../validators/conversationValidators");
const express = require("express");

const router = express.Router();

const conversationController = require("../controllers/conversationController");
const authMiddleware = require("../middleware/authMiddleware");
const csrfMiddleware = require("../middleware/csrfMiddleware");
const asyncHandler = require("../utils/asyncHandler");

router.use(authMiddleware);

// Create conversation
router.post(
  "/",
  csrfMiddleware,
  asyncHandler(conversationController.createConversation),
);

// Get all conversations
router.get("/", asyncHandler(conversationController.getConversations));

// Send message to AI
router.post(
  "/:id/messages",
  csrfMiddleware,
  validateMiddleware(sendMessageSchema),
  asyncHandler(conversationController.sendMessage),
);

// Get single conversation
router.get("/:id", asyncHandler(conversationController.getConversation));

module.exports = router;
