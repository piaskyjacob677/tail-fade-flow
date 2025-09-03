const mongoose = require("mongoose");
const { SchemaTypes } = require("mongoose");
const newSchema = new mongoose.Schema({
  betSlip: {
    type: SchemaTypes.ObjectId,
  },
  user: {
    type: SchemaTypes.ObjectId,
    ref: "user"
  },
  content: {
    type: String,
  },
  votes: {
    type: [SchemaTypes.ObjectId],
    default: []
  }
}, {
  timestamps: true,
  collection: "comment"
});
module.exports = newSchema;