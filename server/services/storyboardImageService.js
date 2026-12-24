import axios from "axios";
import FormData from "form-data";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";

const CLOUDFLARE_MODEL = "@cf/black-forest-labs/flux-2-klein-4b";
const MAX_SOURCE_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_REFERENCE_DIMENSION = 511;
const MAX_REFERENCE_IMAGES = 4;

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

const fetchCharacterReferenceImage = async (imageUrl) => {
    let parsedUrl;

    try {
        parsedUrl = new URL(imageUrl);
    } catch {
        const error = new Error("Invalid character reference image URL");
        error.statusCode = 400;
        throw error;
    }

    if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.hostname !== "res.cloudinary.com"
    ) {
        const error = new Error(
            "Character reference images must use a valid Cloudinary HTTPS URL"
        );
        error.statusCode = 400;
        throw error;
    }

    const response = await axios.get(imageUrl, {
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
            "Character reference image is empty or exceeds the 8 MB limit"
        );
        error.statusCode = 400;
        throw error;
    }

    return buffer;
};

const prepareReferenceImage = async (buffer) => {
    const detectedType = await fileTypeFromBuffer(buffer);
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (!detectedType || !allowedTypes.includes(detectedType.mime)) {
        const error = new Error(
            "Character reference must be a valid JPEG, PNG, or WebP image"
        );
        error.statusCode = 400;
        throw error;
    }

    try {
        return await sharp(buffer, { failOn: "error" })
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
            "A character reference image could not be processed"
        );
        error.statusCode = 400;
        throw error;
    }
};

const callCloudflareImageModel = async ({ prompt, imageBuffers = [] }) => {
    validateCloudflareConfig();

    const formData = new FormData();

    formData.append("prompt", prompt);
    formData.append("width", "1024");
    formData.append("height", "768");

    imageBuffers.forEach((image, index) => {
        formData.append(`input_image_${index}`, image, {
            filename: `character-reference-${index}.png`,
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

const generateStoryboardSceneImage = async ({
    prompt,
    characters = [],
}) => {
    if (typeof prompt !== "string" || !prompt.trim()) {
        const error = new Error("A valid scene image prompt is required");
        error.statusCode = 400;
        throw error;
    }

    const validCharacters = Array.isArray(characters)
        ? characters
        : [];

    const imageBuffers = [];
    const charactersWithReference = validCharacters
        .filter((character) => character?.referenceImageUrl)
        .slice(0, MAX_REFERENCE_IMAGES);

    for (const character of charactersWithReference) {
        const originalBuffer = await fetchCharacterReferenceImage(
            character.referenceImageUrl
        );

        const preparedBuffer = await prepareReferenceImage(originalBuffer);
        imageBuffers.push(preparedBuffer);
    }

    return callCloudflareImageModel({
        prompt: prompt.trim(),
        imageBuffers,
    });
};

export default generateStoryboardSceneImage;