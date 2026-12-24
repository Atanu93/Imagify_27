import React, { useContext, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";

const suggestedPrompts = [
    "A futuristic city at sunset",
    "A cute astronaut exploring Mars",
    "A magical forest with glowing flowers",
    "A cinematic portrait in golden light",
];

const Result = () => {
    // Start with no generated image
    const [image, setImage] = useState(null);
    const [imageUrl, setImageUrl] = useState(null); // Cloudinary URL, used for Edit/Regenerate
    const [isImageLoaded, setIsImageLoaded] = useState(false);

    const [loading, setLoading] = useState(false);
    const [input, setInput] = useState("");
    const [generatedPrompt, setGeneratedPrompt] = useState("");

    // Image-to-Image entry state (only relevant before generation)
    const [genMode, setGenMode] = useState("text"); // "text" | "image"
    const [uploadFile, setUploadFile] = useState(null);
    const [uploadPreview, setUploadPreview] = useState(null);

    // Edit panel state (only relevant after generation)
    const [showEditPanel, setShowEditPanel] = useState(false);
    const [editPrompt, setEditPrompt] = useState("");
    const [actionLoading, setActionLoading] = useState(null); // "regenerate" | "edit" | null

    // Character Memory: which character to generate as (if any), and
    // which one was actually used for the current image (so Regenerate/Edit
    // stay in character too, even if the dropdown selection changes later).
    const [selectedCharacterId, setSelectedCharacterId] = useState("");
    const [usedCharacterId, setUsedCharacterId] = useState(null);

    const {
        generateImage,
        editImage,
        user,
        characters,
        loadCharacters,
    } = useContext(AppContext);

    const selectedCharacter = characters.find(
        (character) => character._id === selectedCharacterId
    );

    useEffect(() => {
        loadCharacters();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // --------------------------------------------
    // Upload handling (Image-to-Image)
    // --------------------------------------------
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) {
            return;
        }

        setUploadFile(file);
        setUploadPreview(URL.createObjectURL(file));
    };

    const clearUpload = () => {
        setUploadFile(null);
        setUploadPreview(null);
    };

    // --------------------------------------------
    // Generate Image (text-to-image OR image-to-image)
    // --------------------------------------------
    const onSubmitHandler = async (e) => {
        e.preventDefault();

        const prompt = input.trim();

        if (!prompt || loading) {
            return;
        }

        if (genMode === "image" && !uploadFile) {
            return;
        }

        setLoading(true);

        try {
            const result =
                genMode === "image"
                    ? await editImage({
                        prompt,
                        file: uploadFile,
                        mode: "image-to-image",
                        characterId: selectedCharacterId || undefined,
                    })
                    : await generateImage(prompt, selectedCharacterId || null);

            if (result) {
                setImage(result.resultImage);
                setImageUrl(result.imageUrl);
                setGeneratedPrompt(prompt);
                setIsImageLoaded(true);
                setUsedCharacterId(selectedCharacterId || null);
            }
        } finally {
            setLoading(false);
        }
    };

    // --------------------------------------------
    // Generate Another Image
    // --------------------------------------------
    const handleGenerateAnother = () => {
        setImage(null);
        setImageUrl(null);
        setGeneratedPrompt("");
        setInput("");
        setIsImageLoaded(false);
        setGenMode("text");
        clearUpload();
        setShowEditPanel(false);
        setEditPrompt("");
        setSelectedCharacterId("");
        setUsedCharacterId(null);
    };

    // --------------------------------------------
    // Suggested Prompt
    // --------------------------------------------
    const handleSuggestedPrompt = (prompt) => {
        setInput(prompt);
    };

    // --------------------------------------------
    // Regenerate — same prompt, same source image, new result
    // --------------------------------------------
    const handleRegenerate = async () => {
        if (!imageUrl || actionLoading) {
            return;
        }

        setActionLoading("regenerate");

        try {
            const result = await editImage({
                prompt: generatedPrompt,
                sourceImageUrl: imageUrl,
                mode: "regenerate",
                characterId: usedCharacterId || undefined,
            });

            if (result) {
                setImage(result.resultImage);
                setImageUrl(result.imageUrl);
            }
        } finally {
            setActionLoading(null);
        }
    };

    // --------------------------------------------
    // Edit — new instruction applied to the current image
    // --------------------------------------------
    const handleEditSubmit = async (e) => {
        e.preventDefault();

        const instruction = editPrompt.trim();

        if (!instruction || !imageUrl || actionLoading) {
            return;
        }

        setActionLoading("edit");

        try {
            const result = await editImage({
                prompt: instruction,
                sourceImageUrl: imageUrl,
                mode: "edit",
                characterId: usedCharacterId || undefined,
            });

            if (result) {
                setImage(result.resultImage);
                setImageUrl(result.imageUrl);
                setGeneratedPrompt(instruction);
                setShowEditPanel(false);
                setEditPrompt("");
            }
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <section className="relative min-h-[90vh] overflow-hidden px-4 py-12 sm:px-6 lg:px-10">

            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">

                <motion.div
                    animate={{
                        x: [0, 40, 0],
                        y: [0, -30, 0],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute left-10 top-20 h-80 w-80 rounded-full bg-blue-200/30 blur-3xl"
                />

                <motion.div
                    animate={{
                        x: [0, -40, 0],
                        y: [0, 30, 0],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute bottom-20 right-10 h-80 w-80 rounded-full bg-purple-200/30 blur-3xl"
                />
            </div>

            {/* ==========================================
                PROMPT SECTION
            ========================================== */}
            <AnimatePresence mode="wait">

                {!isImageLoaded && (
                    <motion.div
                        key="prompt-section"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.5 }}
                        className="mx-auto flex w-full max-w-5xl flex-col items-center"
                    >
                        {/* Logo Icon */}
                        <motion.div
                            animate={{
                                y: [0, -8, 0],
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="mb-6"
                        >
                            <img
                                src={assets.logo_icon}
                                alt="Imagify"
                                className="w-20 sm:w-24"
                            />
                        </motion.div>

                        {/* Heading */}
                        <h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 sm:text-4xl lg:text-5xl">
                            Create Amazing Images
                        </h1>

                        <p className="mt-4 max-w-2xl text-center text-sm leading-6 text-gray-500 sm:text-base">
                            Turn your imagination into stunning AI-generated
                            visuals. Describe anything and let Imagify bring
                            your idea to life.
                        </p>

                        {/* Prompt Card */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.15 }}
                            className="mt-10 w-full rounded-4xl border border-gray-200 bg-white/80 p-5 shadow-2xl backdrop-blur-xl sm:p-7"
                        >
                            {/* Mode Toggle: Text-to-Image / Image-to-Image */}
                            <div className="mb-5 flex justify-center">
                                <div className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1">
                                    <button
                                        type="button"
                                        onClick={() => setGenMode("text")}
                                        className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${genMode === "text"
                                            ? "bg-white text-blue-600 shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                            }`}
                                    >
                                        Text to Image
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setGenMode("image")}
                                        className={`rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${genMode === "image"
                                            ? "bg-white text-blue-600 shadow-sm"
                                            : "text-gray-500 hover:text-gray-700"
                                            }`}
                                    >
                                        Image to Image
                                    </button>
                                </div>
                            </div>


                            {/* Character Consistency Selector */}
                            {characters.length > 0 && (
                                <div className="mb-5">
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Character Consistency (optional)
                                    </label>

                                    <select
                                        value={selectedCharacterId}
                                        onChange={(e) =>
                                            setSelectedCharacterId(e.target.value)
                                        }
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-blue-300"
                                    >
                                        <option value="">No character — ordinary generation</option>

                                        {characters.map((character) => (
                                            <option
                                                key={character._id}
                                                value={character._id}
                                            >
                                                {character.name}
                                            </option>
                                        ))}
                                    </select>

                                    {selectedCharacter ? (
                                        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3">
                                            {selectedCharacter.referenceImageUrl ? (
                                                <img
                                                    src={selectedCharacter.referenceImageUrl}
                                                    alt={`${selectedCharacter.name} reference`}
                                                    className="h-16 w-16 rounded-xl border border-white object-cover shadow-sm"
                                                />
                                            ) : (
                                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white text-2xl text-blue-400">
                                                    <span>✦</span>
                                                </div>
                                            )}

                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-gray-800">
                                                    {selectedCharacter.name}
                                                </p>

                                                {selectedCharacter.referenceImageUrl ? (
                                                    <>
                                                        <p className="mt-1 text-xs font-medium text-blue-700">
                                                            Visual reference active
                                                        </p>
                                                        <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                                            This saved image helps maintain the
                                                            character's recognizable appearance
                                                            across different scenes.
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="mt-1 text-xs font-medium text-amber-700">
                                                            Description-based character guidance
                                                        </p>
                                                        <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                                            No saved reference image. The character
                                                            description will guide generation, but
                                                            visual consistency may vary.
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-2 rounded-xl bg-gray-50 px-3 py-2 text-xs leading-relaxed text-gray-500">
                                            {genMode === "text"
                                                ? "Ordinary text-to-image generation. No saved character reference will be used."
                                                : "Image-to-image editing without a saved character reference."}
                                        </p>
                                    )}
                                </div>
                            )}


                            <form
                                onSubmit={onSubmitHandler}
                                className="w-full"
                            >
                                {/* Upload dropzone — only in Image-to-Image mode */}
                                {genMode === "image" && (
                                    <div className="mb-4">
                                        {uploadPreview ? (
                                            <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-3">
                                                <img
                                                    src={uploadPreview}
                                                    alt="Upload preview"
                                                    className="h-16 w-16 rounded-xl object-cover"
                                                />

                                                <div className="flex-1 text-sm text-gray-600">
                                                    {uploadFile?.name}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={clearUpload}
                                                    className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 transition hover:border-red-300 hover:text-red-500"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 bg-white py-8 text-center text-sm text-gray-500 transition hover:border-blue-300 hover:bg-blue-50/40">
                                                <span>
                                                    Click to upload an image
                                                </span>
                                                <span className="text-xs text-gray-400">
                                                    PNG or JPG, up to 8MB
                                                </span>

                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleFileChange}
                                                    className="hidden"
                                                />
                                            </label>
                                        )}
                                    </div>
                                )}

                                <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm sm:flex-row sm:items-center">
                                    <input
                                        type="text"
                                        value={input}
                                        onChange={(e) =>
                                            setInput(e.target.value)
                                        }
                                        placeholder={
                                            genMode === "image"
                                                ? "Describe how to transform this image..."
                                                : "Describe what you want to generate..."
                                        }
                                        className="min-w-0 flex-1 bg-transparent px-5 py-4 text-sm text-gray-700 outline-none placeholder:text-gray-400 sm:text-base"
                                    />

                                    <motion.button
                                        whileHover={{
                                            scale: 1.03,
                                        }}
                                        whileTap={{
                                            scale: 0.97,
                                        }}
                                        type="submit"
                                        disabled={
                                            loading ||
                                            (genMode === "image" && !uploadFile)
                                        }
                                        className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-purple-600 px-7 py-4 text-sm font-medium text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {loading ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                                Generating...
                                            </>
                                        ) : (
                                            <>
                                                Generate
                                                <img
                                                    src={assets.star_group}
                                                    alt=""
                                                    className="h-5 w-5"
                                                />
                                            </>
                                        )}
                                    </motion.button>
                                </div>
                            </form>

                            {/* Suggested Prompts */}
                            <div className="mt-6">
                                <p className="mb-3 text-sm font-medium text-gray-600">
                                    Try a suggested prompt
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {suggestedPrompts.map(
                                        (prompt, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() =>
                                                    handleSuggestedPrompt(
                                                        prompt
                                                    )
                                                }
                                                className="rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 sm:text-sm"
                                            >
                                                {prompt}
                                            </button>
                                        )
                                    )}
                                </div>
                            </div>

                            {/* Small Info */}
                            <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-400 sm:justify-start">
                                <span>✨ AI powered</span>
                                <span>⚡ Fast generation</span>
                                <span>🎨 Creative freedom</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}

                {/* ==========================================
                    GENERATED RESULT
                ========================================== */}

                {isImageLoaded && image && (
                    <motion.div
                        key="result-section"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="mx-auto w-full max-w-5xl"
                    >
                        {/* Result Heading */}
                        <div className="mb-7 text-center">
                            <p className="text-sm font-medium text-blue-600">
                                ✨ Your creation is ready
                            </p>

                            <h1 className="mt-2 text-3xl font-bold text-gray-800 sm:text-4xl">
                                Your AI Generated Image
                            </h1>

                            <p className="mt-2 text-gray-500">
                                Crafted with Imagify
                            </p>
                        </div>

                        {/* Image Card */}
                        <div className="overflow-hidden rounded-4xl border border-gray-200 bg-white/80 p-2 shadow-2xl backdrop-blur-xl sm:p-3">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={image}
                                    initial={{
                                        opacity: 0,
                                        scale: 0.97,
                                    }}
                                    animate={{
                                        opacity: 1,
                                        scale: 1,
                                    }}
                                    transition={{
                                        duration: 0.5,
                                    }}
                                    src={image}
                                    alt="Generated artwork"
                                    className="max-h-170 w-full rounded-3xl object-cover"
                                />
                            </AnimatePresence>
                        </div>

                        {/* Creator + Prompt Info */}
                        <div className="mt-6 grid gap-4 md:grid-cols-2">

                            {/* Creator */}
                            <div className="rounded-2xl border border-gray-200 bg-white/80 p-5 shadow-sm backdrop-blur-xl">
                                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                                    Created for
                                </p>

                                <div className="mt-3 flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                                        <img
                                            src={assets.profile_icon}
                                            alt="User"
                                            className="w-5"
                                        />
                                    </div>

                                    <div>
                                        <p className="font-semibold text-gray-800">
                                            {user?.name || "Imagify User"}
                                        </p>

                                        <p className="text-sm text-gray-400">
                                            Imagify Creator
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Prompt */}
                            <div className="rounded-2xl border border-gray-200 bg-white/80 p-5 shadow-sm backdrop-blur-xl">
                                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                                    Prompt Used
                                </p>

                                <p className="mt-3 text-sm leading-6 text-gray-700">
                                    "{generatedPrompt}"
                                </p>
                            </div>
                        </div>

                        {/* Inline Edit Panel */}
                        <AnimatePresence>
                            {showEditPanel && (
                                <motion.form
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    onSubmit={handleEditSubmit}
                                    className="mt-5 overflow-hidden rounded-2xl border border-purple-100 bg-purple-50/60 p-5"
                                >
                                    <p className="mb-3 text-sm font-semibold text-purple-700">
                                        ✏️ Describe your edit
                                    </p>

                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <input
                                            type="text"
                                            value={editPrompt}
                                            onChange={(e) =>
                                                setEditPrompt(e.target.value)
                                            }
                                            placeholder="e.g. Make the buildings taller and add flying cars"
                                            className="min-w-0 flex-1 rounded-xl border border-purple-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400"
                                        />

                                        <button
                                            type="submit"
                                            disabled={
                                                actionLoading === "edit" ||
                                                !editPrompt.trim()
                                            }
                                            className="rounded-xl bg-purple-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {actionLoading === "edit"
                                                ? "Editing..."
                                                : "Apply Edit"}
                                        </button>
                                    </div>
                                </motion.form>
                            )}
                        </AnimatePresence>

                        {/* Suggested Prompt */}
                        {!showEditPanel && (
                            <div className="mt-5 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
                                <p className="text-sm font-semibold text-blue-700">
                                    💡 Want to create another variation?
                                </p>

                                <p className="mt-1 text-sm text-blue-600/80">
                                    Try changing the lighting, mood, camera angle,
                                    style, or subject details in your next prompt.
                                </p>
                            </div>
                        )}

                        {/* Actions */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="mt-8 flex flex-wrap justify-center gap-4"
                        >
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                onClick={handleGenerateAnother}
                                className="rounded-full border border-gray-300 bg-white px-7 py-3 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50"
                            >
                                Generate Another
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                disabled={actionLoading === "regenerate" || !imageUrl}
                                onClick={handleRegenerate}
                                title={
                                    !imageUrl
                                        ? "Not available for this image yet"
                                        : undefined
                                }
                                className="rounded-full border border-gray-300 bg-white px-7 py-3 font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {actionLoading === "regenerate"
                                    ? "Regenerating..."
                                    : "Regenerate"}
                            </motion.button>

                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                type="button"
                                disabled={!imageUrl}
                                onClick={() => setShowEditPanel((v) => !v)}
                                title={
                                    !imageUrl
                                        ? "Not available for this image yet"
                                        : undefined
                                }
                                className="rounded-full border border-purple-300 bg-white px-7 py-3 font-medium text-purple-600 shadow-sm transition hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {showEditPanel ? "Cancel Edit" : "Edit Image"}
                            </motion.button>

                            <motion.a
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                href={image}
                                download="imagify-generated-image.png"
                                className="flex items-center gap-2 rounded-full bg-linear-to-r from-blue-600 to-purple-600 px-7 py-3 font-medium text-white shadow-lg"
                            >
                                <img
                                    src={assets.download_icon}
                                    alt="Download"
                                    className="h-4 w-4"
                                />

                                Download Image
                            </motion.a>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
};

export default Result;
