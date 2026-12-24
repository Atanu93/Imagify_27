import mongoose from "mongoose";
import UserModel from "../models/userModel.js";
import TransactionModel from "../models/transactionModel.js";
import PLANS from "../config/plans.js";

const completePaidCheckoutSession = async (checkoutSession) => {
    // Only verified, fully paid Checkout Sessions are eligible.
    if (
        !checkoutSession ||
        checkoutSession.payment_status !== "paid" ||
        checkoutSession.mode !== "payment" ||
        checkoutSession.status !== "complete"
    ) {
        return { status: "not_paid" };
    }

    const metadata = checkoutSession.metadata || {};
    const { userId, transactionId, planId } = metadata;

    if (
        !mongoose.isValidObjectId(userId) ||
        !mongoose.isValidObjectId(transactionId) ||
        typeof planId !== "string" ||
        !Object.prototype.hasOwnProperty.call(PLANS, planId)
    ) {
        throw new Error("Invalid Checkout Session metadata");
    }

    const plan = PLANS[planId];
    const credits = Number(metadata.credits);
    const expectedAmount = Math.round(plan.amount * 100);

    // Validate Stripe's actual payment details against our configured plan.
    if (
        !Number.isSafeInteger(credits) ||
        credits !== plan.credits ||
        checkoutSession.currency !== "usd" ||
        checkoutSession.amount_total !== expectedAmount
    ) {
        throw new Error(
            `Checkout Session payment details mismatch: ${checkoutSession.id}`
        );
    }

    const mongoSession = await mongoose.startSession();

    try {
        let result = { status: "not_processed" };

        await mongoSession.withTransaction(async () => {
            const transaction = await TransactionModel.findOne({
                _id: transactionId,
                paymentId: checkoutSession.id,
            }).session(mongoSession);

            if (!transaction) {
                throw new Error(
                    `Matching transaction not found: ${checkoutSession.id}`
                );
            }

            // Verify every relevant database field against Stripe metadata
            // and the configured plan.
            if (
                transaction.userId.toString() !== userId ||
                transaction.credits !== plan.credits ||
                transaction.plan !== plan.name ||
                transaction.amount !== plan.amount
            ) {
                throw new Error(
                    `Transaction details mismatch: ${checkoutSession.id}`
                );
            }

            // Idempotency: completed transactions never receive credits again.
            if (transaction.paymentStatus === "completed") {
                result = { status: "already_completed" };
                return;
            }

            if (transaction.paymentStatus !== "pending") {
                result = { status: "not_pending" };
                return;
            }

            // Change status and credit the user in the same MongoDB transaction.
            const updatedTransaction =
                await TransactionModel.findOneAndUpdate(
                    {
                        _id: transaction._id,
                        paymentStatus: "pending",
                    },
                    {
                        $set: { paymentStatus: "completed" },
                    },
                    {
                        returnDocument: "after",
                        session: mongoSession,
                    }
                );

            if (!updatedTransaction) {
                throw new Error(
                    `Unable to claim transaction: ${transaction._id}`
                );
            }

            const userUpdate = await UserModel.updateOne(
                { _id: transaction.userId },
                { $inc: { creditBalance: plan.credits } },
                { session: mongoSession }
            );

            if (userUpdate.matchedCount !== 1) {
                throw new Error(
                    `User not found for transaction: ${transaction._id}`
                );
            }

            result = {
                status: "completed",
                creditsAdded: plan.credits,
            };
        });

        if (result.status === "completed") {
            console.log(
                `Payment completed: ${checkoutSession.id}; ${plan.credits} credits added.`
            );
        }

        return result;
    } finally {
        await mongoSession.endSession();
    }
};

export default completePaidCheckoutSession;
