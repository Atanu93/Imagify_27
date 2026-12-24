import mongoose from "mongoose";

// Storyboard Scene Schema
const storyboardSceneSchema = new mongoose.Schema(
    {
        sceneNumber: {
            type: Number,
            required: true,
            min: 1,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000,
        },
        dialogue: {
            type: String,
            default: "",
            maxlength: 2000,
        },
        imagePrompt: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000,
        },
        characterIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Character",
        }],
        imageUrl: {
            type: String,
            default: null,
        },
        generationStatus: {
            type: String,
            enum: ["pending", "generating", "completed", "failed"],
            default: "pending",
        },
        generationAttemptId: {
            type: String,
            default: null,
        },
        generationStartedAt: {
            type: Date,
            default: null,
        },
        generationError: {
            type: String,
            default: null,
        },
        lastGenerationAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

// Storyboard Project Schema
const storyboardSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150,
        },
        storyIdea: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000,
        },
        synopsis: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000,
        },
        genre: {
            type: String,
            default: "Fantasy",
            trim: true,
            maxlength: 80,
        },
        visualStyle: {
            type: String,
            default: "Cinematic digital illustration",
            trim: true,
            maxlength: 200,
        },
        characterIds: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Character",
        }],
        scenes: {
            type: [storyboardSceneSchema],
            default: [],
        },
        status: {
            type: String,
            enum: ["draft", "ready"],
            default: "draft",
        },
    },
    { timestamps: true }
);

storyboardSchema.index({ userId: 1, updatedAt: -1 });

const StoryboardModel =
    mongoose.models.Storyboard ||
    mongoose.model("Storyboard", storyboardSchema);

export default StoryboardModel;
