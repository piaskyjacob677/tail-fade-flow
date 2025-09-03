class newClass {
    static async init() {
        const exist = await this.exists({});
        if (!exist) {
            const plan1 = new this({
                kind: "yearly",
                interval: "year",
                value: 49.99,
                requireConnected: 0
            });
            await plan1.save()
            const plan2 = new this({
                kind: "monthly",
                interval: "month",
                value: 9.99,
                requireConnected: 1
            });
            await plan2.save();
            const plan3 = new this({
                kind: "monthly_2",
                interval: "month",
                value: 19.99,
                requireConnected: -1
            });
            await plan3.save();
            const Product = require("mongoose").model("stripeProduct");
            await Product.init_product();
        }
    }
}
module.exports = newClass;
