const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
class newClass {
    static async create(data) {
        const newData = new this(data);
        return await newData.save();
    }
}
module.exports = newClass;
