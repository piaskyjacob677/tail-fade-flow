const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  product: {
    type: mongoose.Types.ObjectId,
    required: true,
    ref: "stripProduct"
  },
  plan: {
    type: mongoose.Types.ObjectId,
    ref: "plan"
  },
  stripePriceId: {
    type: String
  },
  value: {
    type: Number
  },
  currency: { type: String, default: "usd" },
  interval: { type: String, enum: ['month', 'year'], default: "month" },
  paymentLink: { type: String }
}, {
  timestamps: true,
  collection: "stripePrice"
});
module.exports = newSchema;