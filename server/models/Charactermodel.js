import mongoose from "mongoose";

const characterSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        // Rich text description injected into generation prompts to keep
        // this character's look/traits consistent across images. This is
        // what actually drives consistency today (works with Clipdrop,
        // no billing dependency).
        description: {
            type: String,
            required: true,
            trim: true,
        },
        // Optional — not used in generation yet. Reserved for when the
        // image edit endpoint (Gemini/OpenAI) is billing-unblocked, for
        // stronger vision-based consistency instead of text-only.
        referenceImageUrl: {
            type: String,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const CharacterModel =
    mongoose.models.character || mongoose.model("Character", characterSchema);

export default CharacterModel;