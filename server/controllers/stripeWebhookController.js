import stripe from "../config/stripe.js";
import completePaidCheckoutSession from "../services/completePaidCheckoutSession.js";

const stripeWebhook = async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    // Verify Stripe webhook signature.
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (err) {
        console.error("Webhook signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Process only successful Checkout payments.
    if (event.type !== "checkout.session.completed") {
        return res.json({ received: true });
    }

    try {
        const result = await completePaidCheckoutSession(
            event.data.object
        );

        console.log("Stripe webhook result:", result.status);

        return res.json({
            received: true,
            status: result.status,
        });
    } catch (error) {
        console.error("Stripe Webhook Processing Error:", error);

        return res.status(500).json({
            success: false,
            message: "Webhook processing failed",
        });
    }
};

export { stripeWebhook };
