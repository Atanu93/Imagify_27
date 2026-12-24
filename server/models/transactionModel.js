import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        plan: {
            type: String,
            required: true,
            trim: true,
        },

        amount: {
            type: Number,
            required: true,
            min: 0,
        },

        credits: {
            type: Number,
            required: true,
            min: 0,
        },

        paymentId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "completed", "failed", "refunded"],
            default: "pending",
        },
    },
    {
        timestamps: true,
    }
);

const transactionModel =
    mongoose.models.Transaction ||
    mongoose.model("Transaction", transactionSchema);

export default transactionModel; 