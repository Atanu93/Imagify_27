import mongoose from "mongoose";

const historySchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        prompt: {
            type: String,
            required: true,
            trim: true,
        },
        imageUrl: {
            type: String,
            required: true,
        },
        // Which flow produced this image.
        mode: {
            type: String,
            enum: ["text-to-image", "image-to-image", "edit", "regenerate"],
            default: "text-to-image",
        },
        // The image this one was derived from (edit / regenerate / image-to-image).
        sourceImageUrl: {
            type: String,
            default: null,
        },
        // The character used for this generation, if any.
        characterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Character",
            default: null,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

const HistoryModel =
    mongoose.models.history || mongoose.model("History", historySchema);

export default HistoryModel;