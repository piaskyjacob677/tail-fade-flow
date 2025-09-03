const Stripe = require("stripe");
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
class newClass {
    static async init_price(product) {
        const exist = await this.exists({});
        console.log(1)
        if (!exist) {
            console.log(2)
            const plan = await require("mongoose").model("plan").find();
            for (let i = 0; i < plan.length; i++) {
                console.log(product.stripeProductId);
                try {

                    const price = await stripe.prices.create({
                        unit_amount: Math.round(plan[i].value * 100),
                        currency: 'usd',
                        recurring: { interval: plan[i].interval },
                        product: product.stripeProductId,
                    });
                    const newPrice = new this({
                        product: product.id,
                        plan: plan[i]._id,
                        stripePriceId: price.id,
                        value: plan[i].value,
                        currency: "usd",
                        interval: plan[i].interval
                    });
                    await newPrice.save();
                } catch (error) {
                    console.log(error)
                }
            }
            await this.init_paymentLink();
        }
    }
    static async init_paymentLink() {
        try {
            const Plan = require("mongoose").model("plan");
            const prices = await this.find({});
            for (let i = 0; i < prices.length; i++) {
                const paymentLink = await stripe.paymentLinks.create({
                    line_items: [
                        {
                            price: prices[i].stripePriceId,
                            quantity: 1,
                        },
                    ],
                    after_completion: {
                        type: 'redirect',
                        redirect: {
                            url: 'https://noshotapp.io/dashboard',
                        },
                    },
                    // allow_promotion_codes: true,
                });
                prices[i].paymentLink = paymentLink.url;
                await prices[i].save();
                const plan = await Plan.findById(prices[i].plan);
                plan.paymentLink = paymentLink.url;
                await plan.save();
            }
            console.log("initPaymentLink")
        } catch (error) {
            console.log(error)
        }
    }
}
module.exports = newClass;
