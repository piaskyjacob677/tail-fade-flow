const mongoose = require('mongoose');
module.exports = async () => {
    await mongoose.connect(process.env.DATABASE_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
    console.log("Database connected");
    require("../models/user");
    require("../models/actionLog");
    require("../models/betSlip");
    require("../models/plan");
    require("../models/stripe/product");
    require("../models/stripe/customer");
    require("../models/stripe/subscription");
    require("../models/stripe/price");
    require("../models/comment");
}