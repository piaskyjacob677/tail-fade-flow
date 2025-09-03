const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  kind: {
    type: String,
    default: "yearly",
    enum: [
      "yearly",
      "monthly",
      "monthly_2"
    ]
  },
  value: {
    type: Number,
  },
  interval: {
    type: String,
    enum: [
      "year",
      "month"
    ],
    default: "month"
  },
  paymentLink: {
    type: String
  },
  requireConnected: {
    type: Number
  }
}, {
  timestamps: true,
  collection: "plan"
});
module.exports = newSchema;