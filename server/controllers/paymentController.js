import mongoose from "mongoose";
import UserModel from "../models/userModel.js";
import TransactionModel from "../models/transactionModel.js";
import stripe from "../config/stripe.js";
import PLANS from "../config/plans.js";
import completePaidCheckoutSession from "../services/completePaidCheckoutSession.js";

// ==================================================
// CREATE STRIPE CHECKOUT SESSION
// ==================================================

const createCheckoutSession = async (req, res) => {
    try {
        if (!process.env.FRONTEND_URL) {
            console.error("FRONTEND_URL is not set in .env");
            return res.status(500).json({
                success: false,
                message: "Server misconfiguration: FRONTEND_URL missing",
            });
        }

        const { planId } = req.body;
        const userId = req.userId;

        if (
            !userId ||
            typeof planId !== "string" ||
            !Object.prototype.hasOwnProperty.call(PLANS, planId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid plan selected",
            });
        }

        const user = await UserModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const plan = PLANS[planId];

        const transactionId = new mongoose.Types.ObjectId();

        const session = await stripe.checkout.sessions.create({
            mode: "payment",
            line_items: [
                {
                    price_data: {
                        currency: "usd",
                        product_data: {
                            name: `${plan.name} Plan`,
                            description: `${plan.credits} Imagify credits`,
                        },
                        unit_amount: Math.round(plan.amount * 100),
                    },
                    quantity: 1,
                },
            ],
            customer_email: user.email,
            success_url: `${process.env.FRONTEND_URL}/buy-credit?payment=success&transactionId=${transactionId}`,
            cancel_url: `${process.env.FRONTEND_URL}/buy-credit?payment=cancelled`,
            metadata: {
                userId: userId.toString(),
                planId,
                credits: plan.credits.toString(),
                transactionId: transactionId.toString(),
            },
        });

        const transaction = await TransactionModel.create({
            _id: transactionId,
            userId,
            plan: plan.name,
            amount: plan.amount,
            credits: plan.credits,
            paymentId: session.id,
            paymentStatus: "pending",
        });

        return res.status(200).json({
            success: true,
            url: session.url,
            transactionId: transaction._id,
        });
    } catch (error) {
        console.error("Stripe Checkout Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create checkout session",
        });
    }
};

// ==================================================
// GET TRANSACTION STATUS + STRIPE RECONCILIATION
// ==================================================

const getTransactionStatus = async (req, res) => {
    try {
        const { transactionId } = req.params;
        const userId = req.userId;

        if (!mongoose.isValidObjectId(transactionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID",
            });
        }

        const transaction = await TransactionModel.findOne({
            _id: transactionId,
            userId,
        });

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found",
            });
        }

        // Reconcile only pending transactions.
        if (transaction.paymentStatus === "pending") {
            try {
                // Retrieve the authoritative Checkout Session from Stripe.
                const checkoutSession =
                    await stripe.checkout.sessions.retrieve(
                        transaction.paymentId
                    );

                const result = await completePaidCheckoutSession(
                    checkoutSession
                );

                if (result.status === "completed") {
                    console.log(
                        `Payment reconciled: ${transaction.paymentId}`
                    );
                }
            } catch (reconciliationError) {
                // A temporary Stripe/database error must not falsely mark
                // a transaction as completed or failed.
                console.error(
                    "Payment Reconciliation Error:",
                    reconciliationError
                );
            }
        }

        // Read the latest transaction status after reconciliation.
        const updatedTransaction = await TransactionModel.findOne({
            _id: transactionId,
            userId,
        });

        if (!updatedTransaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found",
            });
        }

        return res.status(200).json({
            success: true,
            status: updatedTransaction.paymentStatus,
            credits: updatedTransaction.credits,
            plan: updatedTransaction.plan,
        });
    } catch (error) {
        console.error("Get Transaction Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch transaction status",
        });
    }
};

export { createCheckoutSession, getTransactionStatus };
