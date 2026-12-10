const Conversation = require("../models/Conversation");
const createError = require("../utils/createError");
const aiService = require("./aiService");
const productService = require("./productService");
const { rankProducts, compareProducts } = require("./productRankingService");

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
    throw createError(404, "Conversation not found", "CONVERSATION_NOT_FOUND");
  }

  return conversation;
};

const createConversation = async (userId, title) => {
  return Conversation.create({
    user: userId,
    title: title || "New Conversation",
    messages: [],
    agentState: {},
  });
};

const sendMessage = async (conversationId, userId, message) => {
  const conversation = await getConversationById(conversationId, userId);

  const conversationHistory = conversation.messages.slice(-20).map((msg) => ({
    role: msg.role,
    content: msg.content,
  }));

  const requirements = conversation.agentState || {};
  const aiResponse = await aiService.sendMessageToAI(
    message,
    conversationHistory,
    requirements,
  );
  let finalResponse = aiResponse;
  let visualPrompt = "";
  if (aiResponse.intent === "room_visualization") {
    visualPrompt = aiResponse.visual_prompt || "";
  }

  let products = [];
  if (
    ["shopping", "product_comparison"].includes(aiResponse.intent) &&
    !aiResponse.requires_clarification
  ) {
    products = await productService.searchProducts({
      query: aiResponse.brand || "",
      category: aiResponse.category || "",
    });
    products = rankProducts(
      products,
      aiResponse.preferences,
      aiResponse.budget * 100,
    );

    if (aiResponse.intent === "product_comparison") {
      products = compareProducts(products);
    }
    finalResponse = await aiService.sendMessageToAI(
      message,
      conversationHistory,
      {
        ...requirements,
        category: aiResponse.category,
        budget: aiResponse.budget,
        brand: aiResponse.brand,
        use_case: aiResponse.use_case,
        preferences: aiResponse.preferences,
      },
      products,
    );
  }
  const title =
    conversation.messages.length === 0 &&
    conversation.title === "New Conversation"
      ? message.trim().slice(0, 50)
      : conversation.title;

  const updatedConversation = await Conversation.findOneAndUpdate(
    {
      _id: conversationId,
      user: userId,
      __v: conversation.__v,
    },
    {
      $push: {
        messages: {
          $each: [
            { role: "user", content: message },
            {
              role: "assistant",
              content: finalResponse.reply,
              trace: finalResponse.trace,
            },
          ],
        },
      },
      $set: {
        title,
        agentState: {
          category: aiResponse.category,
          budget: aiResponse.budget,
          brand: aiResponse.brand,
          use_case: aiResponse.use_case,
          preferences: aiResponse.preferences,
        },
      },
      $inc: { __v: 1 },
    },
    { new: true },
  );

  if (!updatedConversation) {
    throw createError(
      409,
      "Conversation was updated by another request. Please retry.",
      "CONVERSATION_CONFLICT",
    );
  }

  return {
    conversation: updatedConversation,
    reply: finalResponse.reply,
    intent: finalResponse.intent,
    requiresClarification: finalResponse.requires_clarification,
    trace: finalResponse.trace,
    products,
    visualPrompt,
  };
};

module.exports = {
  getUserConversations,
  getConversationById,
  createConversation,
  sendMessage,
};
