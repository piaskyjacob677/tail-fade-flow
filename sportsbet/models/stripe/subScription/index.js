const mongoose = require("mongoose");
const schema = require("./schema");
const newClass = require("./class");
schema.loadClass(newClass);
const model = mongoose.model("stripeSubscription", schema);
module.exports = model;
