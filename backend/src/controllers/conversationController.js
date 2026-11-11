
const conversationService = require("../services/conversationService");
const aiService = require("../services/aiService");

const createConversation = async (req, res) => {
  const conversation = await conversationService.createConversation(
    req.user.id,
    req.body.title
  );

  res.status(201).json({
    success: true,
    data: conversation,
  });
};

const getConversations = async (req, res) => {
  const conversations = await conversationService.getUserConversations(
    req.user.id
  );

  res.status(200).json({
    success: true,
    data: conversations,
  });
};

const getConversation = async (req, res) => {
  const conversation = await conversationService.getConversationById(
    req.params.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    data: conversation,
  });
};

const sendMessage = async (req, res) => {
  const result = await conversationService.sendMessage(
    req.params.id,
    req.user.id,
    req.body.message
  );

  res.status(200).json({
    success: true,
    data: result,
  });
};

module.exports = {
  createConversation,
  getConversations,
  getConversation,
  sendMessage,
};
