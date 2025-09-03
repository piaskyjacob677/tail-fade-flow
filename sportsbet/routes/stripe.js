const Stripe = require('stripe');
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const express = require('express');
const Plan = require("mongoose").model("plan");
const StripePrice = require("mongoose").model("stripePrice");
const StripeSubscription = require("mongoose").model("stripeSubscription");
const User = require("mongoose").model("user");
const catchAsync = require('../utils/catchAsync');
const router = express.Router();
router.post('/webhook', catchAsync(async (req, res) => {
    console.log(req);
    console.log(body);
    console.log(11111)
    try {
        const sig = req.headers['stripe-signature'];
        let event;
        try {
            event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
        } catch (err) {
            return res.status(400).send(`Webhook Error: ${err.message}`);
        }
        
        res.send({ received: true });
    } catch (error) {
        console.log(error);
        res.status(500).send("Error occured.");
    }
}));

module.exports = router;