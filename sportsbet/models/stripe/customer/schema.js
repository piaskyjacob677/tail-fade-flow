const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  stripeCustomerId: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
  collection: "stripeCustomer"
});
module.exports = newSchema;