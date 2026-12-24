import mongoose from "mongoose";
import { randomUUID } from "node:crypto";

import UserModel from "../models/userModel.js";
import HistoryModel from "../models/historyModel.js";
import StoryboardModel from "../models/storyboardModel.js";
import CharacterModel from "../models/Charactermodel.js";
import cloudinary from "../config/cloudinary.js";

import { generateStoryboardWithAI } from "../services/storyboardAIService.js";
import generateStoryboardSceneImage from "../services/storyboardImageService.js";

// --------------------------------------------------
// Character Validation
// --------------------------------------------------

const validateCharacterIds = async (characterIds, userId) => {
    if (characterIds === undefined) return [];

    if (!Array.isArray(characterIds) || characterIds.length > 20) {
        throw new Error(
            "Character selection must be an array of up to 20 characters."
        );
    }

    const uniqueIds = [...new Set(characterIds.map(String))];

    if (uniqueIds.some((id) => !mongoose.isValidObjectId(id))) {
        throw new Error("One or more character IDs are invalid.");
    }

    if (uniqueIds.length === 0) return [];

    const ownedCharacters = await CharacterModel.find({
        _id: { $in: uniqueIds },
        userId,
    }).select("_id");

    if (ownedCharacters.length !== uniqueIds.length) {
        throw new Error(
            "One or more selected characters do not belong to your account."
        );
    }

    return ownedCharacters.map((character) => character._id);
};

// --------------------------------------------------
// Credit Management
// --------------------------------------------------

const reserveStoryboardCredit = async (userId) => {
    const user = await UserModel.findOneAndUpdate(
        {
            _id: userId,
            creditBalance: { $gte: 1 },
        },
        {
            $inc: { creditBalance: -1 },
        },
        {
            returnDocument: "after",
        }
    );

    if (user) return user;

    const existingUser = await UserModel.findById(userId)
        .select("creditBalance");

    if (!existingUser) {
        const error = new Error("User not found.");
        error.statusCode = 404;
        throw error;
    }

    const error = new Error("Insufficient credits.");
    error.statusCode = 403;
    error.creditBalance = existingUser.creditBalance;

    throw error;
};

const refundStoryboardCredit = async (userId) => {
    const user = await UserModel.findByIdAndUpdate(
        userId,
        { $inc: { creditBalance: 1 } },
        { returnDocument: "after" }
    );

    if (!user) {
        throw new Error("Unable to refund the reserved credit.");
    }

    return user.creditBalance;
};

// --------------------------------------------------
// Generate and Save Storyboard
// --------------------------------------------------

export const generateStoryboard = async (req, res) => {
    try {
        const {
            title,
            storyIdea,
            genre = "Fantasy",
            visualStyle = "Cinematic digital illustration",
            sceneCount = 5,
            characterIds = [],
        } = req.body;

        let verifiedCharacterIds;

        try {
            verifiedCharacterIds = await validateCharacterIds(
                characterIds,
                req.userId
            );
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        let generatedStory;

        try {
            generatedStory = await generateStoryboardWithAI({
                title,
                storyIdea,
                genre,
                visualStyle,
                sceneCount,
            });
        } catch (error) {
            return res.status(error.statusCode || 400).json({
                success: false,
                message: error.message || "Unable to generate the story.",
            });
        }

        const scenes = generatedStory.scenes.map((scene) => ({
            ...scene,
            characterIds: verifiedCharacterIds,
            generationStatus: "pending",
        }));

        const storyboard = await StoryboardModel.create({
            userId: req.userId,
            title: title.trim(),
            storyIdea: storyIdea.trim(),
            synopsis: generatedStory.synopsis,
            genre: genre.trim(),
            visualStyle: visualStyle.trim(),
            characterIds: verifiedCharacterIds,
            scenes,
            status: "ready",
        });

        return res.status(201).json({
            success: true,
            message: "Storyboard generated and saved successfully.",
            storyboard,
        });
    } catch (error) {
        console.error("Generate storyboard error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to save the storyboard. Please try again.",
        });
    }
};

// --------------------------------------------------
// Generate One Storyboard Scene Image
// --------------------------------------------------

export const generateStoryboardSceneImageController = async (req, res) => {
    const { id, sceneId } = req.params;
    const userId = req.userId;

    if (
        !mongoose.isValidObjectId(id) ||
        !mongoose.isValidObjectId(sceneId)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid storyboard or scene ID.",
        });
    }

    const attemptId = randomUUID();

    let creditReserved = false;
    let uploadedPublicId = null;
    let historyEntryId = null;

    try {

        // Regeneration must be explicitly requested by the frontend.
        const isRegeneration = req.body?.regenerate === true;

        // Atomically lock an eligible scene.
        const allowedStatuses = isRegeneration
            ? ["completed"]
            : ["pending", "failed"];

        const lockedStoryboard = await StoryboardModel.findOneAndUpdate(
            {
                _id: id,
                userId,
                scenes: {
                    $elemMatch: {
                        _id: sceneId,
                        generationStatus: {
                            $in: allowedStatuses,
                        },
                    },
                },
            },
            {
                $set: {
                    "scenes.$.generationStatus": "generating",
                    "scenes.$.generationAttemptId": attemptId,
                    "scenes.$.generationStartedAt": new Date(),
                    "scenes.$.generationError": null,
                },
            },
            {
                returnDocument: "after",
            }
        );

        if (!lockedStoryboard) {
            const existingStoryboard = await StoryboardModel.findOne({
                _id: id,
                userId,
            }).select("scenes._id scenes.generationStatus");

            if (!existingStoryboard) {
                return res.status(404).json({
                    success: false,
                    message: "Storyboard not found.",
                });
            }

            const existingScene = existingStoryboard.scenes.id(sceneId);

            if (!existingScene) {
                return res.status(404).json({
                    success: false,
                    message: "Scene not found.",
                });
            }

            return res.status(409).json({
                success: false,
                message:
                    existingScene.generationStatus === "generating"
                        ? "This scene is already being generated. Please wait."
                        : isRegeneration
                            ? "This scene must have a completed image before regeneration."
                            : "This scene already has a generated image. Use regeneration instead.",
            });
        }


        if (!lockedStoryboard) {
            const existingStoryboard = await StoryboardModel.findOne({
                _id: id,
                userId,
            }).select("scenes._id scenes.generationStatus");

            if (!existingStoryboard) {
                return res.status(404).json({
                    success: false,
                    message: "Storyboard not found.",
                });
            }

            const existingScene = existingStoryboard.scenes.id(sceneId);

            if (!existingScene) {
                return res.status(404).json({
                    success: false,
                    message: "Scene not found.",
                });
            }

            return res.status(409).json({
                success: false,
                message:
                    existingScene.generationStatus === "completed"
                        ? "This scene already has a generated image."
                        : "This scene is already being generated. Please wait.",
            });
        }

        const scene = lockedStoryboard.scenes.id(sceneId);

        // Reserve exactly one credit after successfully acquiring the lock.
        const userAfterReservation = await reserveStoryboardCredit(userId);
        creditReserved = true;

        // Load only characters belonging to this user.
        const sceneCharacterIds = scene.characterIds || [];

        const characters = sceneCharacterIds.length
            ? await CharacterModel.find({
                _id: { $in: sceneCharacterIds },
                userId,
            }).select("name description referenceImageUrl")
            : [];

        if (characters.length !== sceneCharacterIds.length) {
            throw new Error(
                "One or more storyboard characters could not be verified."
            );
        }

        const characterInstructions = characters
            .map((character) => {
                return (
                    `${character.name}: ` +
                    `${character.description.slice(0, 500)}`
                );
            })
            .join("\n");

        const prompt = [
            `Create a high-quality illustrated storyboard scene.`,
            `Story title: ${lockedStoryboard.title}.`,
            `Genre: ${lockedStoryboard.genre}.`,
            `Visual style: ${lockedStoryboard.visualStyle}.`,
            `Scene ${scene.sceneNumber}: ${scene.title}.`,
            `Scene description: ${scene.description}.`,
            `Image direction: ${scene.imagePrompt}.`,
            characterInstructions
                ? `Maintain the following character appearances consistently:\n${characterInstructions}`
                : "",
            "Create a cinematic composition with clear subjects, expressive poses, appropriate lighting, and detailed environments.",
            "Do not include written captions, subtitles, watermarks, or speech bubbles.",
        ]
            .filter(Boolean)
            .join("\n\n");

        // Generate using the separate Cloudflare storyboard image service.
        const resultImage = await generateStoryboardSceneImage({
            prompt,
            characters,
        });

        // Upload generated image to the dedicated storyboard folder.
        const uploadResult = await cloudinary.uploader.upload(
            resultImage,
            {
                folder: "imagify/storyboards",
                resource_type: "image",
            }
        );

        if (!uploadResult?.secure_url || !uploadResult?.public_id) {
            throw new Error(
                "Unable to store the generated storyboard image."
            );
        }

        uploadedPublicId = uploadResult.public_id;

        // Save the generated image in the existing History collection.
        const historyEntry = await HistoryModel.create({
            userId,
            prompt,
            imageUrl: uploadResult.secure_url,
            mode: "text-to-image",
            characterId: characters[0]?._id || null,
        });

        historyEntryId = historyEntry._id;

        // Complete only the scene associated with this generation attempt.
        const updatedStoryboard = await StoryboardModel.findOneAndUpdate(
            {
                _id: id,
                userId,
                scenes: {
                    $elemMatch: {
                        _id: sceneId,
                        generationAttemptId: attemptId,
                        generationStatus: "generating",
                    },
                },
            },
            {
                $set: {
                    "scenes.$.imageUrl": uploadResult.secure_url,
                    "scenes.$.generationStatus": "completed",
                    "scenes.$.generationAttemptId": null,
                    "scenes.$.generationStartedAt": null,
                    "scenes.$.generationError": null,
                    "scenes.$.lastGenerationAt": new Date(),
                },
            },
            {
                returnDocument: "after",
            }
        );

        if (!updatedStoryboard) {
            throw new Error(
                "The storyboard scene changed before image generation could be saved."
            );
        }

        return res.status(200).json({
            success: true,
            message: "Storyboard scene image generated successfully.",
            storyboard: updatedStoryboard,
            imageUrl: uploadResult.secure_url,
            creditBalance: userAfterReservation.creditBalance,
        });
    } catch (error) {
        console.error(
            "Generate storyboard scene image error:",
            error.message
        );

        // Remove partially saved History entry if the operation failed.
        if (historyEntryId) {
            try {
                await HistoryModel.deleteOne({
                    _id: historyEntryId,
                    userId,
                });
            } catch (cleanupError) {
                console.error(
                    "Storyboard History cleanup error:",
                    cleanupError.message
                );
            }
        }

        // Remove partially uploaded Cloudinary asset if necessary.
        if (uploadedPublicId) {
            try {
                await cloudinary.uploader.destroy(uploadedPublicId);
            } catch (cleanupError) {
                console.error(
                    "Storyboard Cloudinary cleanup error:",
                    cleanupError.message
                );
            }
        }

        // Mark this attempt as failed without overwriting another attempt.
        try {
            await StoryboardModel.updateOne(
                {
                    _id: id,
                    userId,
                    scenes: {
                        $elemMatch: {
                            _id: sceneId,
                            generationAttemptId: attemptId,
                        },
                    },
                },
                {
                    $set: {
                        "scenes.$.generationStatus": "failed",
                        "scenes.$.generationAttemptId": null,
                        "scenes.$.generationStartedAt": null,
                        "scenes.$.generationError":
                            (error.message || "Image generation failed.")
                                .slice(0, 500),
                    },
                }
            );
        } catch (updateError) {
            console.error(
                "Storyboard failure status update error:",
                updateError.message
            );
        }

        let creditBalance = error.creditBalance;

        if (creditReserved) {
            try {
                creditBalance = await refundStoryboardCredit(userId);
            } catch (refundError) {
                console.error(
                    "Storyboard credit refund error:",
                    refundError.message
                );
            }
        }

        return res.status(error.statusCode || 500).json({
            success: false,
            message:
                error.message ||
                "Unable to generate the storyboard scene image.",
            ...(creditBalance !== undefined ? { creditBalance } : {}),
        });
    }
};


export const updateStoryboardScene = async (req, res) => {
    try {
        const { id, sceneId } = req.params;

        if (
            !mongoose.isValidObjectId(id) ||
            !mongoose.isValidObjectId(sceneId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid storyboard or scene ID.",
            });
        }

        const allowedFields = [
            "title",
            "description",
            "dialogue",
            "imagePrompt",
        ];

        const updates = req.body;

        if (
            !updates ||
            typeof updates !== "object" ||
            Array.isArray(updates)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid scene update data.",
            });
        }

        const providedFields = Object.keys(updates);

        if (
            providedFields.length === 0 ||
            providedFields.some(
                (field) => !allowedFields.includes(field)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Only scene title, description, dialogue, and image prompt can be updated.",
            });
        }

        const limits = {
            title: 150,
            description: 3000,
            dialogue: 2000,
            imagePrompt: 3000,
        };

        const setUpdates = {};

        for (const field of providedFields) {
            if (typeof updates[field] !== "string") {
                return res.status(400).json({
                    success: false,
                    message: `${field} must be text.`,
                });
            }

            const value = updates[field].trim();

            if (field !== "dialogue" && value.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot be empty.`,
                });
            }

            if (value.length > limits[field]) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot exceed ${limits[field]} characters.`,
                });
            }

            setUpdates[`scenes.$.${field}`] = value;
        }

        const storyboard = await StoryboardModel.findOneAndUpdate(
            {
                _id: id,
                userId: req.userId,
                scenes: {
                    $elemMatch: {
                        _id: sceneId,
                        generationStatus: { $ne: "generating" },
                    },
                },
            },
            { $set: setUpdates },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        if (!storyboard) {
            const existingStoryboard = await StoryboardModel.findOne({
                _id: id,
                userId: req.userId,
            }).select("scenes._id scenes.generationStatus");

            if (!existingStoryboard) {
                return res.status(404).json({
                    success: false,
                    message: "Storyboard not found.",
                });
            }

            const scene = existingStoryboard.scenes.id(sceneId);

            if (!scene) {
                return res.status(404).json({
                    success: false,
                    message: "Scene not found.",
                });
            }

            return res.status(409).json({
                success: false,
                message: "This scene is currently generating an image. Please wait before editing.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Storyboard scene updated successfully.",
            storyboard,
        });
    } catch (error) {
        console.error("Update storyboard scene error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update the storyboard scene.",
        });
    }
};


// --------------------------------------------------
// Reorder Storyboard Scenes
// --------------------------------------------------

export const reorderStoryboardScenes = async (req, res) => {
    try {
        const { id } = req.params;
        const { sceneIds } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid storyboard ID.",
            });
        }

        if (
            !Array.isArray(sceneIds) ||
            sceneIds.length === 0 ||
            sceneIds.some((sceneId) => !mongoose.isValidObjectId(sceneId))
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid array of scene IDs is required.",
            });
        }

        const uniqueSceneIds = [...new Set(sceneIds.map(String))];

        if (uniqueSceneIds.length !== sceneIds.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate scene IDs are not allowed.",
            });
        }

        const orderedIds = uniqueSceneIds.map(
            (sceneId) => new mongoose.Types.ObjectId(sceneId)
        );

        const storyboard = await StoryboardModel.findOneAndUpdate(
            {
                _id: id,
                userId: req.userId,
                scenes: {
                    $not: {
                        $elemMatch: {
                            generationStatus: "generating",
                        },
                    },
                },
                $expr: {
                    $setEquals: [
                        {
                            $map: {
                                input: "$scenes",
                                as: "scene",
                                in: "$$scene._id",
                            },
                        },
                        orderedIds,
                    ],
                },
            },
            [
                {
                    $set: {
                        scenes: {
                            $map: {
                                input: {
                                    $range: [0, orderedIds.length],
                                },
                                as: "index",
                                in: {
                                    $mergeObjects: [
                                        {
                                            $arrayElemAt: [
                                                {
                                                    $filter: {
                                                        input: "$scenes",
                                                        as: "scene",
                                                        cond: {
                                                            $eq: [
                                                                "$$scene._id",
                                                                {
                                                                    $arrayElemAt: [
                                                                        orderedIds,
                                                                        "$$index",
                                                                    ],
                                                                },
                                                            ],
                                                        },
                                                    },
                                                },
                                                0,
                                            ],
                                        },
                                        {
                                            sceneNumber: {
                                                $add: ["$$index", 1],
                                            },
                                        },
                                    ],
                                },
                            },
                        },
                        updatedAt: new Date(),
                    },
                },
            ],
            {
                returnDocument: "after",
                updatePipeline: true,
            }
        );

        if (!storyboard) {
            const existingStoryboard = await StoryboardModel.findOne({
                _id: id,
                userId: req.userId,
            }).select("scenes._id scenes.generationStatus");

            if (!existingStoryboard) {
                return res.status(404).json({
                    success: false,
                    message: "Storyboard not found.",
                });
            }

            if (
                existingStoryboard.scenes.some(
                    (scene) => scene.generationStatus === "generating"
                )
            ) {
                return res.status(409).json({
                    success: false,
                    message: "Cannot reorder scenes while an image is generating.",
                });
            }

            return res.status(400).json({
                success: false,
                message: "The scene order is invalid. Please refresh and try again.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Storyboard scenes reordered successfully.",
            storyboard,
        });
    } catch (error) {
        console.error("Reorder storyboard scenes error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to reorder storyboard scenes.",
        });
    }
};



// --------------------------------------------------
// Get All User Storyboards
// --------------------------------------------------

export const getUserStoryboards = async (req, res) => {
    try {
        const storyboards = await StoryboardModel.find({
            userId: req.userId,
        }).sort({ updatedAt: -1 });

        return res.status(200).json({
            success: true,
            count: storyboards.length,
            storyboards,
        });
    } catch (error) {
        console.error("Get storyboards error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your storyboards.",
        });
    }
};

// --------------------------------------------------
// Get One User Storyboard
// --------------------------------------------------

export const getStoryboardById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid storyboard ID.",
            });
        }

        const storyboard = await StoryboardModel.findOne({
            _id: id,
            userId: req.userId,
        });

        if (!storyboard) {
            return res.status(404).json({
                success: false,
                message: "Storyboard not found.",
            });
        }

        return res.status(200).json({
            success: true,
            storyboard,
        });
    } catch (error) {
        console.error("Get storyboard error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve the storyboard.",
        });
    }
};

// --------------------------------------------------
// Delete One User Storyboard
// --------------------------------------------------

export const deleteStoryboard = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid storyboard ID.",
            });
        }

        const storyboard = await StoryboardModel.findOneAndDelete({
            _id: id,
            userId: req.userId,
        });

        if (!storyboard) {
            return res.status(404).json({
                success: false,
                message: "Storyboard not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Storyboard deleted successfully.",
        });
    } catch (error) {
        console.error("Delete storyboard error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to delete the storyboard.",
        });
    }
};

