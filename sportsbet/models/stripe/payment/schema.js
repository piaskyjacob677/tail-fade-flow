const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  stripePaymentIntentId: {
    type: String,
    required: true
  },
  amount: Number,
  currency: String,
  status: String,
  paymentMethod: String,
}, {
  timestamps: true,
  collection: "stripePayment"
});
module.exports = newSchema;