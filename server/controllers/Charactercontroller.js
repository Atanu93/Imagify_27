import mongoose from "mongoose";
import CharacterModel from "../models/Charactermodel.js";
import cloudinary from "../config/cloudinary.js";

// ==================================================
// CREATE CHARACTER
// ==================================================
const createCharacter = async (req, res) => {
    try {
        const userId = req.userId;
        const { name, description } = req.body;

        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanDescription =
            typeof description === "string" ? description.trim() : "";

        if (!cleanName || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Character name must contain 1 to 100 characters",
            });
        }

        if (!cleanDescription || cleanDescription.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Character description must contain 1 to 2000 characters",
            });
        }

        let referenceImageUrl = null;

        if (req.file) {
            try {
                const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

                const uploadResult = await cloudinary.uploader.upload(
                    base64Image,
                    {
                        folder: "imagify/characters",
                        resource_type: "image",
                    }
                );

                referenceImageUrl = uploadResult.secure_url;
            } catch (uploadError) {
                console.error(
                    "Character Image Upload Error:",
                    uploadError.message
                );

                return res.status(502).json({
                    success: false,
                    message: "Could not upload the reference image",
                });
            }
        }

        const character = await CharacterModel.create({
            userId,
            name: cleanName,
            description: cleanDescription,
            referenceImageUrl,
        });

        return res.status(201).json({
            success: true,
            message: "Character created successfully",
            character,
        });
    } catch (error) {
        console.error("Create Character Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// ==================================================
// LIST CHARACTERS
// ==================================================
const listCharacters = async (req, res) => {
    try {
        const characters = await CharacterModel.find({
            userId: req.userId,
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            characters,
        });
    } catch (error) {
        console.error("List Characters Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// ==================================================
// REMOVE CHARACTER REFERENCE IMAGE
// ==================================================
const removeCharacterReferenceImage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        const character = await CharacterModel.findOne({
            _id: id,
            userId: req.userId,
        });

        if (!character) {
            return res.status(404).json({
                success: false,
                message: "Character not found",
            });
        }

        if (!character.referenceImageUrl) {
            return res.status(200).json({
                success: true,
                message: "Character has no reference image",
                character,
            });
        }

        // Extract the Cloudinary public ID from the saved URL.
        const imageUrl = new URL(character.referenceImageUrl);
        const uploadIndex = imageUrl.pathname.indexOf("/upload/");

        if (uploadIndex === -1) {
            throw new Error("Invalid Cloudinary reference image URL");
        }

        const uploadedPath = imageUrl.pathname
            .slice(uploadIndex + "/upload/".length)
            .split("/");

        const versionIndex = uploadedPath.findIndex(
            (segment) => /^v\d+$/.test(segment)
        );

        if (versionIndex === -1 || versionIndex === uploadedPath.length - 1) {
            throw new Error("Could not identify Cloudinary image public ID");
        }

        const publicId = uploadedPath
            .slice(versionIndex + 1)
            .join("/")
            .replace(/\.[^/.]+$/, "");

        // Delete the Cloudinary image before clearing the database URL.
        const deleteResult = await cloudinary.uploader.destroy(
            publicId,
            { resource_type: "image" }
        );

        if (
            deleteResult.result !== "ok" &&
            deleteResult.result !== "not found"
        ) {
            throw new Error("Cloudinary could not remove the reference image");
        }

        character.referenceImageUrl = null;
        await character.save();

        return res.status(200).json({
            success: true,
            message: "Character reference image removed successfully",
            character,
        });
    } catch (error) {
        console.error(
            "Remove Character Reference Image Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Could not remove the character reference image",
        });
    }
};


// ==================================================
// UPDATE CHARACTER REFERENCE IMAGE
// ==================================================
const updateCharacterReferenceImage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a reference image",
            });
        }

        const character = await CharacterModel.findOne({
            _id: id,
            userId: req.userId,
        });

        if (!character) {
            return res.status(404).json({
                success: false,
                message: "Character not found",
            });
        }

        const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

        let uploadResult;

        try {
            uploadResult = await cloudinary.uploader.upload(
                base64Image,
                {
                    folder: "imagify/characters",
                    resource_type: "image",
                }
            );
        } catch (uploadError) {
            console.error(
                "Character Reference Update Upload Error:",
                uploadError.message
            );

            return res.status(502).json({
                success: false,
                message: "Could not upload the reference image",
            });
        }

        character.referenceImageUrl = uploadResult.secure_url;

        await character.save();

        return res.status(200).json({
            success: true,
            message: "Character reference image updated successfully",
            character,
        });
    } catch (error) {
        console.error(
            "Update Character Reference Image Error:",
            error.message
        );

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// ==================================================
// UPDATE CHARACTER DETAILS
// ==================================================
const updateCharacter = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        const cleanName =
            typeof name === "string" ? name.trim() : "";

        const cleanDescription =
            typeof description === "string"
                ? description.trim()
                : "";

        if (!cleanName || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Character name must contain 1 to 100 characters",
            });
        }

        if (!cleanDescription || cleanDescription.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Character description must contain 1 to 2000 characters",
            });
        }

        const character = await CharacterModel.findOne({
            _id: id,
            userId: req.userId,
        });

        if (!character) {
            return res.status(404).json({
                success: false,
                message: "Character not found",
            });
        }

        character.name = cleanName;
        character.description = cleanDescription;

        await character.save();

        return res.status(200).json({
            success: true,
            message: "Character updated successfully",
            character,
        });
    } catch (error) {
        console.error("Update Character Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};


// ==================================================
// DELETE CHARACTER
// ==================================================
const deleteCharacter = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        const character = await CharacterModel.findOneAndDelete({
            _id: id,
            userId: req.userId,
        });

        if (!character) {
            return res.status(404).json({
                success: false,
                message: "Character not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Character deleted successfully",
        });
    } catch (error) {
        console.error("Delete Character Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export {
    createCharacter,
    listCharacters,
    deleteCharacter,
    updateCharacter,
    updateCharacterReferenceImage,
    removeCharacterReferenceImage,
};