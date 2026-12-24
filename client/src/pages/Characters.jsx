import React, { useContext, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

import { AppContext } from "../context/AppContext";

const Characters = () => {
    const {
        characters,
        isLoadingCharacters,
        loadCharacters,
        createCharacter,
        updateCharacterReference,
        removeCharacterReference,
        updateCharacter,
        characterReferenceUploadProgress,
        deleteCharacter,
    } = useContext(AppContext);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [updatingReferenceId, setUpdatingReferenceId] = useState(null);
    const [removingReferenceId, setRemovingReferenceId] = useState(null);
    const [selectedReferenceImage, setSelectedReferenceImage] = useState(null);

    const [editingCharacterId, setEditingCharacterId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [isSavingEdit, setIsSavingEdit] = useState(false);

    useEffect(() => {
        loadCharacters();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleFileChange = (e) => {
        const selected = e.target.files?.[0];

        if (!selected) {
            return;
        }

        setFile(selected);
        setPreview(URL.createObjectURL(selected));
    };

    const clearForm = () => {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        setName("");
        setDescription("");
        setFile(null);
        setPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !description.trim() || isCreating) {
            return;
        }

        setIsCreating(true);

        try {
            const created = await createCharacter({
                name: name.trim(),
                description: description.trim(),
                file,
            });

            if (created) {
                clearForm();
            }
        } finally {
            setIsCreating(false);
        }
    };

    const handleStartEdit = (character) => {
        setEditingCharacterId(character._id);
        setEditName(character.name);
        setEditDescription(character.description);
    };

    const handleCancelEdit = () => {
        setEditingCharacterId(null);
        setEditName("");
        setEditDescription("");
        setIsSavingEdit(false);
    };

    const handleSaveEdit = async (e, characterId) => {
        e.preventDefault();

        if (
            !editName.trim() ||
            editName.trim().length > 100 ||
            !editDescription.trim() ||
            editDescription.trim().length > 2000 ||
            isSavingEdit
        ) {
            return;
        }

        setIsSavingEdit(true);

        try {
            const updated = await updateCharacter(characterId, {
                name: editName.trim(),
                description: editDescription.trim(),
            });

            if (updated) {
                handleCancelEdit();
            }
        } finally {
            setIsSavingEdit(false);
        }
    };

    const handleDelete = async (id) => {
        setDeletingId(id);

        try {
            await deleteCharacter(id);
        } finally {
            setDeletingId(null);
        }
    };

    const handleRemoveReferenceImage = async (character) => {
        const confirmed = window.confirm(
            `Remove the saved reference image for "${character.name}"? The character will remain.`
        );

        if (!confirmed) {
            return;
        }

        setRemovingReferenceId(character._id);

        try {
            const removed = await removeCharacterReference(character._id);

            if (removed) {
                setSelectedReferenceImage(null);
            }
        } finally {
            setRemovingReferenceId(null);
        }
    };


    const getImageDimensions = (selectedFile) =>
        new Promise((resolve, reject) => {
            const objectUrl = URL.createObjectURL(selectedFile);
            const image = new Image();

            image.onload = () => {
                const dimensions = {
                    width: image.naturalWidth,
                    height: image.naturalHeight,
                };

                URL.revokeObjectURL(objectUrl);
                resolve(dimensions);
            };

            image.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                reject(
                    new Error(
                        "This file could not be read as an image. Please choose another file."
                    )
                );
            };

            image.src = objectUrl;
        });

    const handleReferenceImageChange = async (characterId, e) => {
        const input = e.target;
        const selected = input.files?.[0];

        if (!selected) {
            return;
        }

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(selected.type)) {
            alert("Unsupported format. Please choose a JPEG, PNG, or WebP image.");
            input.value = "";
            return;
        }

        const maxSize = 8 * 1024 * 1024;

        if (selected.size > maxSize) {
            alert("Image is larger than 8 MB. Please choose a smaller image.");
            input.value = "";
            return;
        }

        let dimensions;

        try {
            dimensions = await getImageDimensions(selected);
        } catch (error) {
            alert(error.message);
            input.value = "";
            return;
        }

        const { width, height } = dimensions;

        if (width < 256 || height < 256) {
            alert(
                `Image is too small (${width} × ${height}). Minimum dimensions are 256 × 256 pixels.`
            );
            input.value = "";
            return;
        }

        if (width > 4096 || height > 4096) {
            alert(
                `Image dimensions are too large (${width} × ${height}). Maximum dimensions are 4096 × 4096 pixels.`
            );
            input.value = "";
            return;
        }

        setUpdatingReferenceId(characterId);

        try {
            await updateCharacterReference(characterId, selected);
        } finally {
            setUpdatingReferenceId(null);
            input.value = "";
        }
    };

    return (
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <div className="mb-10 text-center">
                <h1 className="text-3xl font-bold text-gray-800 sm:text-4xl">
                    Your Characters
                </h1>

                <p className="mt-3 text-gray-500">
                    Create a character once, then reuse it across
                    generations to keep the same look, personality, and
                    style consistent every time.
                </p>
            </div>

            {/* Create Form */}
            <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="mb-12 rounded-3xl border border-gray-200 bg-white/80 p-6 shadow-xl backdrop-blur-xl sm:p-8"
            >
                <h2 className="mb-5 text-lg font-semibold text-gray-800">
                    Create a new character
                </h2>

                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-5">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-600">
                                Name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Nova the Explorer"
                                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-blue-300"
                            />
                        </div>

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-gray-600">
                                Description
                            </label>

                            <textarea
                                value={description}
                                onChange={(e) =>
                                    setDescription(e.target.value)
                                }
                                rows={4}
                                placeholder="Describe their appearance, clothing, personality, and style in detail — this gets woven into every generation. e.g. A young woman with short teal hair, freckles, wearing a worn leather jacket and round glasses, adventurous and warm expression, semi-realistic digital art style."
                                className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-blue-300"
                            />

                            <p className="mt-1.5 text-xs text-gray-400">
                                The more specific, the more consistent your
                                character will look across images.
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-gray-600">
                            Reference image (optional)
                        </label>

                        {preview ? (
                            <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-3">
                                <img
                                    src={preview}
                                    alt="Reference preview"
                                    className="h-20 w-20 rounded-xl object-cover"
                                />

                                <div className="flex-1 text-sm text-gray-600">
                                    {file?.name}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        URL.revokeObjectURL(preview);
                                        setFile(null);
                                        setPreview(null);
                                    }}
                                    className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 transition hover:border-red-300 hover:text-red-500"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <label className="flex h-42 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gray-300 bg-white text-center text-sm text-gray-500 transition hover:border-blue-300 hover:bg-blue-50/40">
                                <span>Click to upload</span>
                                <span className="text-xs text-gray-400">
                                    JPEG, PNG or WebP, up to 8MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        )}

                        <p className="mt-1.5 text-xs text-gray-400">
                            Used as a visual reference when generating images
                            with this character.
                        </p>
                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={
                        isCreating || !name.trim() || !description.trim()
                    }
                    className="mt-6 rounded-full bg-linear-to-r from-blue-600 to-purple-600 px-7 py-3 text-sm font-medium text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isCreating ? "Creating..." : "Create Character"}
                </motion.button>
            </motion.form>

            {/* Character List */}
            {isLoadingCharacters ? (
                <p className="text-center text-sm text-gray-400">
                    Loading your characters...
                </p>
            ) : characters.length === 0 ? (
                <p className="text-center text-sm text-gray-400">
                    No characters yet — create your first one above.
                </p>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <AnimatePresence>
                        {characters.map((character) => (
                            <motion.div
                                key={character._id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="overflow-hidden rounded-2xl border border-gray-200 bg-white/80 shadow-sm backdrop-blur-xl"
                            >
                                {/* Character Reference Image */}
                                {character.referenceImageUrl ? (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedReferenceImage({
                                                url: character.referenceImageUrl,
                                                name: character.name,
                                            })
                                        }
                                        aria-label={`Preview reference image for ${character.name}`}
                                        className="block w-full cursor-zoom-in"
                                    >
                                        <img
                                            src={character.referenceImageUrl}
                                            alt={character.name}
                                            className="h-40 w-full object-cover transition duration-300 hover:opacity-90"
                                        />
                                    </button>
                                ) : (
                                    <div className="flex h-40 w-full items-center justify-center bg-gray-100 text-sm text-gray-400">
                                        No reference image
                                    </div>
                                )}

                                <div className="p-5">
                                    <div className="flex items-start justify-between gap-3">
                                        <h3 className="font-semibold text-gray-800">
                                            {character.name}
                                        </h3>

                                        <div className="flex shrink-0 items-center gap-3">
                                            {editingCharacterId !== character._id && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleStartEdit(character)
                                                    }
                                                    disabled={
                                                        deletingId === character._id ||
                                                        updatingReferenceId === character._id ||
                                                        removingReferenceId === character._id
                                                    }
                                                    className="text-xs text-blue-600 transition hover:text-blue-800 disabled:opacity-50"
                                                >
                                                    Edit
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDelete(character._id)
                                                }
                                                disabled={
                                                    editingCharacterId === character._id ||
                                                    deletingId === character._id ||
                                                    updatingReferenceId === character._id ||
                                                    removingReferenceId === character._id
                                                }
                                                className="text-xs text-gray-400 transition hover:text-red-500 disabled:opacity-50"
                                            >
                                                {deletingId === character._id
                                                    ? "Removing..."
                                                    : "Remove"}
                                            </button>
                                        </div>
                                    </div>

                                    {editingCharacterId === character._id ? (
                                        <form
                                            onSubmit={(e) =>
                                                handleSaveEdit(e, character._id)
                                            }
                                            className="mt-4 space-y-3"
                                        >
                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                                    Character name
                                                </label>
                                                <input
                                                    type="text"
                                                    value={editName}
                                                    onChange={(e) =>
                                                        setEditName(e.target.value)
                                                    }
                                                    maxLength={100}
                                                    required
                                                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                                />
                                            </div>

                                            <div>
                                                <label className="mb-1 block text-xs font-medium text-gray-600">
                                                    Description
                                                </label>
                                                <textarea
                                                    value={editDescription}
                                                    onChange={(e) =>
                                                        setEditDescription(e.target.value)
                                                    }
                                                    maxLength={2000}
                                                    rows={4}
                                                    required
                                                    className="w-full resize-y rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                                                />
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        isSavingEdit ||
                                                        !editName.trim() ||
                                                        !editDescription.trim()
                                                    }
                                                    className="rounded-full bg-blue-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {isSavingEdit
                                                        ? "Saving..."
                                                        : "Save changes"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={handleCancelEdit}
                                                    disabled={isSavingEdit}
                                                    className="rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                                            {character.description}
                                        </p>
                                    )}

                                    {/* Upload / Replace Reference Image */}
                                    <label
                                        className={`mt-4 inline-flex cursor-pointer items-center rounded-full border border-blue-200 px-4 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 ${removingReferenceId === character._id ||
                                            updatingReferenceId === character._id ||
                                            deletingId === character._id
                                            ? "pointer-events-none opacity-50"
                                            : ""
                                            }`}
                                    >
                                        {updatingReferenceId === character._id
                                            ? `Uploading... ${characterReferenceUploadProgress}%`
                                            : character.referenceImageUrl
                                                ? "Replace reference image"
                                                : "Upload reference image"}
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="hidden"
                                            disabled={
                                                updatingReferenceId === character._id ||
                                                deletingId === character._id ||
                                                removingReferenceId === character._id
                                            }
                                            onChange={(e) =>
                                                handleReferenceImageChange(
                                                    character._id,
                                                    e
                                                )
                                            }
                                        />
                                    </label>

                                    {character.referenceImageUrl && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveReferenceImage(
                                                    character
                                                )
                                            }
                                            disabled={
                                                removingReferenceId === character._id ||
                                                updatingReferenceId === character._id ||
                                                deletingId === character._id
                                            }
                                            className="ml-2 mt-4 inline-flex items-center rounded-full border border-red-200 px-4 py-2 text-xs font-medium text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {removingReferenceId === character._id
                                                ? "Removing..."
                                                : "Remove reference image"}
                                        </button>
                                    )}

                                    {updatingReferenceId === character._id && (
                                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-blue-100">
                                            <div
                                                className="h-full rounded-full bg-blue-600 transition-all duration-200"
                                                style={{
                                                    width: `${characterReferenceUploadProgress}%`,
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Reference Image Preview Modal */}
            {selectedReferenceImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                    onClick={() => setSelectedReferenceImage(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Reference image preview for ${selectedReferenceImage.name}`}
                        className="relative w-full max-w-4xl rounded-2xl bg-white p-4 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <h3 className="font-semibold text-gray-800">
                                {selectedReferenceImage.name} — Reference Image
                            </h3>

                            <button
                                type="button"
                                onClick={() => setSelectedReferenceImage(null)}
                                className="rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                            >
                                Close
                            </button>
                        </div>

                        <div className="flex max-h-[75vh] items-center justify-center overflow-hidden rounded-xl bg-gray-100">
                            <img
                                src={selectedReferenceImage.url}
                                alt={`${selectedReferenceImage.name} reference`}
                                className="max-h-[75vh] max-w-full object-contain"
                            />
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Characters;