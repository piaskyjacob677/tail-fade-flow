const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  user: {
    type: mongoose.Types.ObjectId,
    ref: "user"
  },
  tag: {
    type: String,
    // enum: [
    //   "signup",
    //   "cancellation",
    //   "payment",
    //   "alert",
    //   "bettor_created",
    //   "bettoraccount_verified"
    // ]
  },
  description: {
    type: String
  },
  payAmount: {
    type: Number,
    default: 0
  },
  ip: {
    type: String
  }
}, {
  timestamps: true,
  collection: "actionLog"
});
module.exports = newSchema;