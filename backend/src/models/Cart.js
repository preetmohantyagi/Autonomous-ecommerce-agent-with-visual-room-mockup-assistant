const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    retailer: {
      type: String,
      default: "",
    },

    productUrl: {
      type: String,
      default: "",
    },

    priceMinor: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },

    reason: {
      type: String,
      default: "",
    },
  },
  {
    _id: false,
  },
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      default: "My Shopping Cart",
    },

    items: {
      type: [cartItemSchema],
      default: [],
    },

    budgetMinor: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Budget must be a safe integer.",
      },
    },

    status: {
      type: String,
      enum: ["DRAFT", "APPROVED"],
      default: "DRAFT",
    },

    version: {
      type: Number,
      default: 0,
    },

    visualization: {
      status: {
        type: String,
        enum: ["NOT_REQUESTED", "PENDING", "COMPLETED", "FAILED"],
        default: "NOT_REQUESTED",
      },

      imageUrl: {
        type: String,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  },
);

cartSchema.index({ user: 1, updatedAt: -1 });

const Cart = mongoose.model("Cart", cartSchema);

module.exports = Cart;
