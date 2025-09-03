const mongoose = require("mongoose");
const { SchemaTypes } = require("mongoose");
const newSchema = new mongoose.Schema({
  openId: String,
  sportsdataioId: String,
  oddsjamId: String,
  sportradarId: String,
  locale: String,
  name: String,
  fullName: String,
  abbr: String,
  sportId: String
}, {
  timestamps: true,
  collection: "team"
});
module.exports = newSchema;