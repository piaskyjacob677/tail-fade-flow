const mongoose = require("mongoose");

const newSchema = new mongoose.Schema({
  title: {
    type: String,
    default: "main_product"
  },
  stripeProductId: {
    type: String,
  },
  description:{
    type: String,
    default: ""
  }
}, {
  timestamps: true,
  collection: "stripeProduct"
});
module.exports = newSchema;