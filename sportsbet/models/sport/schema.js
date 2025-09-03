const mongoose = require("mongoose");
const { SchemaTypes } = require("mongoose");
const newSchema = new mongoose.Schema({
  openId: String,
  title: String
}, {
  timestamps: true,
  collection: "sport"
});
module.exports = newSchema;