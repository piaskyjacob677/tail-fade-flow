const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
class newClass {
    static async init_product() {
        const exist = await this.exists({});
        if (!exist) {
            const product = await stripe.products.create({
                name: 'main_product',
                type: 'service'
            });
            const newProduct = new this({
                name: "main_product",
                stripeProductId: product.id,
            })
            const insertedProduct = await newProduct.save();
            const Price = require("mongoose").model("stripePrice");
            await Price.init_price(insertedProduct);
        }
    }
}
module.exports = newClass;
