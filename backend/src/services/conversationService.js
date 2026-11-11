
const Conversation = require("../models/Conversation");
const createError = require("../utils/createError");

const getUserConversations = async (userId) => {
  return Conversation.find({ user: userId })
    .select("title updatedAt createdAt")
    .sort({ updatedAt: -1 });
};

const getConversationById = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    user: userId,
  });

  if (!conversation) {
    throw createError(
      404,
      "Conversation not found",
      "CONVERSATION_NOT_FOUND"
    );
  }

  return conversation;
};

const createConversation = async (userId, title) => {
  const conversation = await Conversation.create({
    user: userId,
    title: title || "New Conversation",
    messages: [],
    agentState: {},
  });

  return conversation;
};

module.exports = {
  getUserConversations,
  getConversationById,
  createConversation,
};
