import mongoose from "mongoose";

import UserModel from "../models/userModel.js";
import HistoryModel from "../models/historyModel.js";
import CharacterModel from "../models/Charactermodel.js";
import cloudinary from "../config/cloudinary.js";
import FormData from "form-data";
import axios from "axios";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";

const CLOUDFLARE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const MAX_SOURCE_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_REFERENCE_DIMENSION = 511;

// --------------------------------------------------
// Credit Management
// --------------------------------------------------

const reserveCredit = async (userId) => {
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
        const error = new Error("User not found");
        error.statusCode = 404;
        throw error;
    }

    const error = new Error("Insufficient credits");
    error.statusCode = 403;
    error.creditBalance = existingUser.creditBalance;
    throw error;
};

const refundCredit = async (userId) => {
    const user = await UserModel.findByIdAndUpdate(
        userId,
        { $inc: { creditBalance: 1 } },
        { returnDocument: "after" }
    );

    if (!user) {
        throw new Error("Unable to refund reserved credit");
    }

    return user.creditBalance;
};

// --------------------------------------------------
// Shared: Cloudinary Upload + History Save
// --------------------------------------------------

const finalizeGeneratedImage = async ({
    userId,
    prompt,
    resultImage,
    mode,
    sourceImageUrl,
    characterId,
}) => {
    let uploadedUrl = null;

    try {
        const uploadResult = await cloudinary.uploader.upload(
            resultImage,
            { folder: "imagify" }
        );

        uploadedUrl = uploadResult.secure_url;

        await HistoryModel.create({
            userId,
            prompt: prompt.trim(),
            imageUrl: uploadedUrl,
            mode,
            sourceImageUrl: sourceImageUrl || undefined,
            characterId: characterId || undefined,
        });
    } catch (error) {
        console.error("Image Finalization Error:", error.message);
    }

    // The AI generation succeeded, so its credit remains consumed even if
    // Cloudinary or history persistence fails.
    return { uploadedUrl };
};

// --------------------------------------------------
// Cloudflare Workers AI Configuration
// --------------------------------------------------

const validateCloudflareConfig = () => {
    if (
        !process.env.CLOUDFLARE_ACCOUNT_ID ||
        !process.env.CLOUDFLARE_API_TOKEN
    ) {
        const error = new Error(
            "Cloudflare image service is not configured"
        );
        error.statusCode = 503;
        throw error;
    }
};

// --------------------------------------------------
// Source Image Validation / Preparation
// --------------------------------------------------

const fetchCloudinarySourceImage = async (sourceImageUrl) => {
    let parsedUrl;

    try {
        parsedUrl = new URL(sourceImageUrl);
    } catch {
        const error = new Error("Invalid source image URL");
        error.statusCode = 400;
        throw error;
    }

    // Only fetch HTTPS images from Cloudinary. Do not allow arbitrary
    // URLs supplied by clients to trigger server-side requests.
    if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.hostname !== "res.cloudinary.com"
    ) {
        const error = new Error(
            "Source image URL must be a valid Cloudinary HTTPS URL"
        );
        error.statusCode = 400;
        throw error;
    }

    const response = await axios.get(sourceImageUrl, {
        responseType: "arraybuffer",
        timeout: 20000,
        maxContentLength: MAX_SOURCE_IMAGE_BYTES,
        maxBodyLength: MAX_SOURCE_IMAGE_BYTES,
        maxRedirects: 0,
        validateStatus: (status) => status >= 200 && status < 300,
    });

    const buffer = Buffer.from(response.data);

    if (!buffer.length || buffer.length > MAX_SOURCE_IMAGE_BYTES) {
        const error = new Error(
            "Source image is empty or exceeds the 8 MB limit"
        );
        error.statusCode = 400;
        throw error;
    }

    return buffer;
};

const prepareReferenceImage = async (buffer) => {
    if (
        !buffer ||
        !buffer.length ||
        buffer.length > MAX_SOURCE_IMAGE_BYTES
    ) {
        const error = new Error(
            "Source image is empty or exceeds the 8 MB limit"
        );
        error.statusCode = 400;
        throw error;
    }

    const detectedType = await fileTypeFromBuffer(buffer);
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
        const error = new Error(
            "Only valid JPEG, PNG, and WebP images are supported"
        );
        error.statusCode = 400;
        throw error;
    }

    try {
        // Cloudflare requires each reference image to be smaller than
        // 512x512. Convert to PNG and fit within 511x511.
        return await sharp(buffer, {
            failOn: "error",
            limitInputPixels: 40000000,
        })
            .rotate()
            .resize({
                width: MAX_REFERENCE_DIMENSION,
                height: MAX_REFERENCE_DIMENSION,
                fit: "inside",
                withoutEnlargement: true,
            })
            .png()
            .toBuffer();
    } catch {
        const error = new Error(
            "The uploaded source image could not be processed"
        );
        error.statusCode = 400;
        throw error;
    }
};


// --------------------------------------------------
// Cloudflare FLUX.2 Klein 4B Request
// --------------------------------------------------


const callCloudflareImageModel = async ({
    prompt,
    imageBuffer,
    imageBuffers,
}) => {
    validateCloudflareConfig();

    const referenceImages = Array.isArray(imageBuffers)
        ? imageBuffers
        : imageBuffer
            ? [imageBuffer]
            : [];

    if (referenceImages.length > 4) {
        const error = new Error(
            "A maximum of four reference images is supported"
        );
        error.statusCode = 400;
        throw error;
    }

    for (const image of referenceImages) {
        if (
            !Buffer.isBuffer(image) ||
            !image.length ||
            image.length > MAX_SOURCE_IMAGE_BYTES
        ) {
            const error = new Error(
                "A reference image is invalid or exceeds the 8 MB limit"
            );
            error.statusCode = 400;
            throw error;
        }
    }

    const formData = new FormData();
    formData.append("prompt", prompt);
    formData.append("width", "1024");
    formData.append("height", "768");

    referenceImages.forEach((image, index) => {
        formData.append(`input_image_${index}`, image, {
            filename: `reference-${index}.png`,
            contentType: "image/png",
        });
    });

    const endpoint =
        `https://api.cloudflare.com/client/v4/accounts/` +
        `${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${CLOUDFLARE_MODEL}`;

    const { data } = await axios.post(endpoint, formData, {
        headers: {
            ...formData.getHeaders(),
            Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
        },
        timeout: 120000,
        maxBodyLength: MAX_SOURCE_IMAGE_BYTES * 4 + 1024 * 1024,
        maxContentLength: 20 * 1024 * 1024,
    });

    if (data?.success !== true) {
        const message =
            data?.errors?.map((item) => item.message).join("; ") ||
            "Cloudflare returned an unsuccessful response";

        const error = new Error(message);
        error.statusCode = 502;
        throw error;
    }

    const base64Image = data?.result?.image;

    if (
        typeof base64Image !== "string" ||
        !base64Image.trim()
    ) {
        const error = new Error(
            "Cloudflare returned no image data"
        );
        error.statusCode = 502;
        throw error;
    }

    return `data:image/png;base64,${base64Image}`;
};

// --------------------------------------------------
// Text-to-Image Generation (Clipdrop - unchanged)
// --------------------------------------------------


const generateImage = async (req, res) => {
    let creditReserved = false;
    let reservedCreditBalance = null;

    try {
        const { prompt, characterId } = req.body;
        const userId = req.userId;

        if (
            characterId &&
            !mongoose.Types.ObjectId.isValid(characterId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        if (
            typeof prompt !== "string" ||
            !prompt.trim() ||
            prompt.trim().length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Prompt must contain between 1 and 2000 characters.",
            });
        }

        let character = null;

        if (characterId) {
            character = await CharacterModel.findOne({
                _id: characterId,
                userId,
            });

            if (!character) {
                return res.status(400).json({
                    success: false,
                    message: "Character not found",
                });
            }
        }

        const cleanPrompt = prompt.trim();

        const effectivePrompt = character
            ? `${character.description.trim()}. ${cleanPrompt}`
            : cleanPrompt;

        let referenceImage = null;

        // Use the saved character reference image when available.
        if (character?.referenceImageUrl) {
            const sourceBuffer = await fetchCloudinarySourceImage(
                character.referenceImageUrl
            );

            referenceImage = await prepareReferenceImage(sourceBuffer);
        }

        // Only require Clipdrop when using text-to-image without
        // a saved character reference image.
        if (!referenceImage && !process.env.CLIPDROP_API_KEY) {
            console.error("CLIPDROP_API_KEY is missing");

            return res.status(500).json({
                success: false,
                message: "Image service is not configured",
            });
        }

        // Reserve exactly one credit.
        const reservedUser = await reserveCredit(userId);
        creditReserved = true;
        reservedCreditBalance = reservedUser.creditBalance;

        let resultImage;

        if (referenceImage) {
            // Character-based generation using visual reference.
            const characterPrompt = `
                Use the provided reference image as the visual identity
                of the same character.

                Preserve the character's recognizable facial identity,
                face shape, eye color, hairstyle, hair color and
                distinctive features.

                Keep the character's clothing and accessories consistent
                unless the scene description explicitly requests a change.

                Do not create a different character.

                Character description: ${character.description.trim()}.

                Scene description: ${cleanPrompt}
            `;

            resultImage = await callCloudflareImageModel({
                prompt: characterPrompt,
                imageBuffer: referenceImage,
            });
        } else {
            // Existing Clipdrop generation for ordinary prompts
            // and characters without a reference image.
            const formData = new FormData();
            formData.append("prompt", effectivePrompt);

            const { data } = await axios.post(
                "https://clipdrop-api.co/text-to-image/v1",
                formData,
                {
                    headers: {
                        ...formData.getHeaders(),
                        "x-api-key": process.env.CLIPDROP_API_KEY,
                    },
                    responseType: "arraybuffer",
                    timeout: 60000,
                }
            );

            const imageBuffer = Buffer.from(data);

            if (!imageBuffer.length) {
                throw new Error("Clipdrop returned an empty image");
            }

            resultImage =
                `data:image/png;base64,${imageBuffer.toString("base64")}`;
        }

        // Generation succeeded; consume the reserved credit.
        creditReserved = false;

        const { uploadedUrl } = await finalizeGeneratedImage({
            userId,
            prompt: cleanPrompt,
            resultImage,
            mode: "text-to-image",
            sourceImageUrl: null,
            characterId: character?._id || null,
        });

        return res.status(200).json({
            success: true,
            message: "Image generated successfully",
            creditBalance: reservedCreditBalance,
            resultImage,
            imageUrl: uploadedUrl,
        });

    } catch (error) {
        console.error(
            "Generate Image Error:",
            error.response?.data || error.message
        );

        if (creditReserved) {
            try {
                const refundedBalance = await refundCredit(req.userId);

                console.log(
                    "Generation failed. Credit refunded. Balance:",
                    refundedBalance
                );
            } catch (refundError) {
                console.error(
                    "CRITICAL: Credit refund failed:",
                    refundError.message
                );
            }
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                ...(error.creditBalance !== undefined && {
                    creditBalance: error.creditBalance,
                }),
            });
        }

        if (error.response) {
            return res.status(502).json({
                success: false,
                message: "Image generation service failed",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};



// --------------------------------------------------
// Image-to-Image / Edit / Regenerate (Cloudflare FLUX.2)
// --------------------------------------------------

const editImage = async (req, res) => {
    let creditReserved = false;
    let reservedCreditBalance = null;

    try {
        const {
            prompt,
            sourceImageUrl,
            mode,
            characterId,
        } = req.body;

        const userId = req.userId;

        if (
            characterId &&
            !mongoose.Types.ObjectId.isValid(characterId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid character ID",
            });
        }

        if (
            typeof prompt !== "string" ||
            !prompt.trim() ||
            prompt.trim().length > 2000
        ) {
            return res.status(400).json({
                success: false,
                message: "Prompt must contain between 1 and 2000 characters.",
            });
        }

        if (!req.file && !sourceImageUrl) {
            return res.status(400).json({
                success: false,
                message:
                    "An image is required — upload one or provide sourceImageUrl",
            });
        }

        validateCloudflareConfig();

        let character = null;

        if (characterId) {
            character = await CharacterModel.findOne({
                _id: characterId,
                userId,
            });

            if (!character) {
                return res.status(400).json({
                    success: false,
                    message: "Character not found",
                });
            }
        }

        const cleanPrompt = prompt.trim();
        const effectivePrompt = character
            ? `${character.description.trim()}. ${cleanPrompt}`
            : cleanPrompt;

        let originalImageBuffer;

        if (req.file) {
            originalImageBuffer = req.file.buffer;
        } else {
            // Verify that the source image belongs to the authenticated user.
            const ownedImage = await HistoryModel.findOne({
                userId,
                imageUrl: sourceImageUrl,
            }).select("_id");

            if (!ownedImage) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to edit this image.",
                });
            }

            originalImageBuffer = await fetchCloudinarySourceImage(sourceImageUrl);
        }

        const referenceImage = await prepareReferenceImage(
            originalImageBuffer
        );

        const referenceImages = [referenceImage];

        if (character?.referenceImageUrl) {
            const characterImageBuffer = await fetchCloudinarySourceImage(
                character.referenceImageUrl
            );

            const preparedCharacterImage = await prepareReferenceImage(
                characterImageBuffer
            );

            referenceImages.push(preparedCharacterImage);
        }

        const reservedUser = await reserveCredit(userId);
        creditReserved = true;
        reservedCreditBalance = reservedUser.creditBalance;

        const characterAwarePrompt = character?.referenceImageUrl
            ? `Use reference image 0 as the source image. Preserve its scene, composition, and intended edits. Use reference image 1 as the character identity reference. Maintain the character's recognizable facial features, hairstyle, clothing details, and visual identity from reference image 1. Do not copy the scene or composition from reference image 1. ${effectivePrompt}`
            : effectivePrompt;

        const resultImage = await callCloudflareImageModel({
            prompt: characterAwarePrompt,
            imageBuffers: referenceImages,
        });
        // A valid image was returned; consume the reserved credit.
        creditReserved = false;

        const { uploadedUrl } = await finalizeGeneratedImage({
            userId,
            prompt: cleanPrompt,
            resultImage,
            mode: mode || "edit",
            sourceImageUrl: sourceImageUrl || null,
            characterId: character?._id || null,
        });

        return res.status(200).json({
            success: true,
            message: "Image edited successfully",
            creditBalance: reservedCreditBalance,
            resultImage,
            imageUrl: uploadedUrl,
        });
    } catch (error) {
        console.error(
            "Edit Image Error:",
            error.response?.data || error.message
        );

        if (creditReserved) {
            try {
                const refundedBalance = await refundCredit(req.userId);
                console.log(
                    "Editing failed. Credit refunded. Balance:",
                    refundedBalance
                );
            } catch (refundError) {
                console.error(
                    "CRITICAL: Credit refund failed:",
                    refundError.message
                );
            }
        }

        if (error.statusCode) {
            return res.status(error.statusCode).json({
                success: false,
                message: error.message,
                ...(error.creditBalance !== undefined && {
                    creditBalance: error.creditBalance,
                }),
            });
        }

        if (error.response?.status === 429) {
            return res.status(429).json({
                success: false,
                message:
                    "Image service quota is temporarily unavailable. Your credit has been refunded. Please try again later.",
            });
        }

        if (error.response) {
            return res.status(502).json({
                success: false,
                message:
                    "Image editing service failed. Your credit has been refunded if generation did not complete.",
            });
        }

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export { generateImage, editImage };