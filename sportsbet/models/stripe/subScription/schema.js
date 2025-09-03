const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  stripeSubscriptionId: {
    type: String,
    required: true,
    unique: true
  },
  price: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'stripePrice',
    required: true
  },
  status: {
    type: String,
    required: true,
    default: "incomplete"
  }, // 'active', 'incomplete', 'canceled', etc.
}, {
  timestamps: true,
  collection: "stripeSubscription"
});
module.exports = newSchema;