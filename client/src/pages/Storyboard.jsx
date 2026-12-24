import React, { useContext, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppContext } from "../context/AppContext";
import SceneCard from "../components/SceneCard";
import ComicViewer from "../components/ComicViewer";

const genres = [
    "Fantasy",
    "Adventure",
    "Science Fiction",
    "Mystery",
    "Thriller",
    "Romance",
    "Horror",
    "Drama",
    "Comedy",
    "Historical",
];

const visualStyles = [
    "Cinematic digital illustration",
    "Anime",
    "Photorealistic",
    "3D animated",
    "Comic book",
    "Watercolor painting",
    "Fantasy concept art",
    "Pixel art",
];

const Storyboard = () => {
    const {
        storyboards,
        isLoadingStoryboards,
        loadStoryboards,
        generateStoryboard,
        deleteStoryboard,
        characters,
        loadCharacters,
        generateStoryboardSceneImage,
        updateStoryboardScene,
        reorderStoryboardScenes,
    } = useContext(AppContext);

    const [title, setTitle] = useState("");
    const [storyIdea, setStoryIdea] = useState("");
    const [genre, setGenre] = useState("Fantasy");
    const [visualStyle, setVisualStyle] = useState(
        "Cinematic digital illustration"
    );
    const [sceneCount, setSceneCount] = useState(5);
    const [selectedCharacterIds, setSelectedCharacterIds] = useState([]);

    const [isGenerating, setIsGenerating] = useState(false);
    const [generatingSceneKey, setGeneratingSceneKey] = useState(null);

    const [deletingId, setDeletingId] = useState(null);
    const [expandedStoryboardId, setExpandedStoryboardId] = useState(null);
    const [expandedSceneId, setExpandedSceneId] = useState(null);

    const [editingSceneKey, setEditingSceneKey] = useState(null);
    const [savingScene, setSavingScene] = useState(false);
    const [reorderingScenes, setReorderingScenes] = useState(false);

    const [comicStoryboardId, setComicStoryboardId] = useState(null);
    const [comicLayout, setComicLayout] = useState(2);

    // Remembers which button opened Comic View so focus can return to it
    const comicTriggerRef = useRef(null);

    const [sceneEditForm, setSceneEditForm] = useState({
        title: "",
        description: "",
        dialogue: "",
        imagePrompt: "",
    });

    useEffect(() => {
        loadStoryboards();
        loadCharacters();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCharacterToggle = (characterId) => {
        setSelectedCharacterIds((previous) =>
            previous.includes(characterId)
                ? previous.filter((id) => id !== characterId)
                : [...previous, characterId]
        );
    };

    const clearForm = () => {
        setTitle("");
        setStoryIdea("");
        setGenre("Fantasy");
        setVisualStyle("Cinematic digital illustration");
        setSceneCount(5);
        setSelectedCharacterIds([]);
    };

    const handleGenerate = async (event) => {
        event.preventDefault();

        if (!title.trim() || !storyIdea.trim() || isGenerating) {
            return;
        }

        if (title.trim().length > 150) {
            return;
        }

        if (storyIdea.trim().length > 5000) {
            return;
        }

        setIsGenerating(true);

        try {
            const created = await generateStoryboard({
                title: title.trim(),
                storyIdea: storyIdea.trim(),
                genre,
                visualStyle,
                sceneCount: Number(sceneCount),
                characterIds: selectedCharacterIds,
            });

            if (created) {
                clearForm();
                setExpandedStoryboardId(created._id);
                setExpandedSceneId(null);
            }
        } finally {
            setIsGenerating(false);
        }
    };

    const handleDelete = async (storyboardId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this storyboard? This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        setDeletingId(storyboardId);

        try {
            const deleted = await deleteStoryboard(storyboardId);

            if (deleted) {
                if (expandedStoryboardId === storyboardId) {
                    setExpandedStoryboardId(null);
                    setExpandedSceneId(null);
                }

                if (comicStoryboardId === storyboardId) {
                    setComicStoryboardId(null);
                }
            }
        } finally {
            setDeletingId(null);
        }
    };

    // --------------------------------------------------
    // Start editing a storyboard scene
    // --------------------------------------------------
    const handleEditScene = (scene, sceneKey) => {
        if (generatingSceneKey || scene.generationStatus === "generating") {
            return;
        }

        setSceneEditForm({
            title: scene.title || "",
            description: scene.description || "",
            dialogue: scene.dialogue || "",
            imagePrompt: scene.imagePrompt || "",
        });

        setEditingSceneKey(sceneKey);
    };

    // --------------------------------------------------
    // Cancel scene editing
    // --------------------------------------------------
    const handleCancelSceneEdit = () => {
        if (savingScene) return;

        setEditingSceneKey(null);

        setSceneEditForm({
            title: "",
            description: "",
            dialogue: "",
            imagePrompt: "",
        });
    };

    // --------------------------------------------------
    // Save storyboard scene edits
    // --------------------------------------------------
    const handleSaveSceneEdit = async (
        storyboardId,
        sceneId
    ) => {
        if (savingScene || !sceneId) return;

        const updates = {
            title: sceneEditForm.title.trim(),
            description: sceneEditForm.description.trim(),
            dialogue: sceneEditForm.dialogue.trim(),
            imagePrompt: sceneEditForm.imagePrompt.trim(),
        };

        if (
            !updates.title ||
            !updates.description ||
            !updates.imagePrompt
        ) {
            return;
        }

        if (
            updates.title.length > 150 ||
            updates.description.length > 3000 ||
            updates.dialogue.length > 2000 ||
            updates.imagePrompt.length > 3000
        ) {
            return;
        }

        setSavingScene(true);

        try {
            const updated = await updateStoryboardScene(
                storyboardId,
                sceneId,
                updates
            );

            if (updated) {
                setEditingSceneKey(null);

                setSceneEditForm({
                    title: "",
                    description: "",
                    dialogue: "",
                    imagePrompt: "",
                });
            }
        } finally {
            setSavingScene(false);
        }
    };

    // --------------------------------------------------
    // Move a storyboard scene up or down
    // --------------------------------------------------
    const handleMoveScene = async (
        storyboardId,
        scenes,
        currentIndex,
        direction
    ) => {
        if (
            reorderingScenes ||
            generatingSceneKey ||
            savingScene ||
            editingSceneKey ||
            scenes.some(
                (scene) => scene.generationStatus === "generating"
            )
        ) {
            return;
        }

        const targetIndex = currentIndex + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= scenes.length
        ) {
            return;
        }

        const reorderedScenes = [...scenes];

        [
            reorderedScenes[currentIndex],
            reorderedScenes[targetIndex],
        ] = [
                reorderedScenes[targetIndex],
                reorderedScenes[currentIndex],
            ];

        const sceneIds = reorderedScenes.map(
            (scene) => scene._id
        );

        setReorderingScenes(true);

        try {
            await reorderStoryboardScenes(
                storyboardId,
                sceneIds
            );
        } finally {
            setReorderingScenes(false);
        }
    };

    const handleGenerateSceneImage = async (
        storyboardId,
        sceneId,
        sceneKey,
        regenerate = false
    ) => {
        if (!sceneId || generatingSceneKey) {
            return;
        }

        if (regenerate) {
            const confirmed = window.confirm(
                "Regenerating this scene will use 1 image credit. Your previous image will remain in Gallery/History. Do you want to continue?"
            );

            if (!confirmed) {
                return;
            }
        }

        setGeneratingSceneKey(sceneKey);

        try {
            await generateStoryboardSceneImage(
                storyboardId,
                sceneId,
                regenerate
            );
        } finally {
            setGeneratingSceneKey(null);
        }
    };

    const toggleStoryboard = (storyboardId) => {
        setExpandedStoryboardId((previous) =>
            previous === storyboardId ? null : storyboardId
        );
        setExpandedSceneId(null);
    };


    const comicStoryboard = storyboards?.find(
        (storyboard) => storyboard._id === comicStoryboardId
    );

    const closeComicView = () => {
        setComicStoryboardId(null);
    };

    return (
        <div className="min-h-screen py-10">
            {/* Page heading */}
            <div className="mx-auto mb-10 max-w-5xl text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-200 bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-700">
                        <span>✦</span>
                        AI Story Creation Studio
                    </span>

                    <h1 className="mb-4 text-3xl font-bold text-gray-900 sm:text-5xl">
                        AI Storyboard &{" "}
                        <span className="bg-linear-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                            Comic Studio
                        </span>
                    </h1>

                    <p className="mx-auto max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
                        Turn your imagination into an engaging story with
                        AI-generated scenes, dialogue, and visual prompts.
                        Build your own storyboard using your saved characters.
                    </p>
                </motion.div>
            </div>

            {/* Story generation form */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mx-auto mb-12 max-w-5xl rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:p-8"
            >
                <div className="mb-7">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Create a new story
                    </h2>
                    <p className="mt-2 text-sm text-gray-500">
                        Describe your idea and let your local AI model develop
                        it into a scene-by-scene storyboard.
                    </p>
                </div>

                <form onSubmit={handleGenerate} className="space-y-6">
                    {/* Title */}
                    <div>
                        <label
                            htmlFor="story-title"
                            className="mb-2 block text-sm font-semibold text-gray-700"
                        >
                            Story title
                        </label>

                        <input
                            id="story-title"
                            type="text"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            maxLength={150}
                            required
                            placeholder="e.g. The Last Dragon Guardian"
                            disabled={isGenerating}
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {title.length}/150
                        </p>
                    </div>

                    {/* Story idea */}
                    <div>
                        <label
                            htmlFor="story-idea"
                            className="mb-2 block text-sm font-semibold text-gray-700"
                        >
                            Story idea
                        </label>

                        <textarea
                            id="story-idea"
                            value={storyIdea}
                            onChange={(event) =>
                                setStoryIdea(event.target.value)
                            }
                            maxLength={5000}
                            required
                            rows={5}
                            disabled={isGenerating}
                            placeholder="Describe your story, its main characters, the setting, the conflict, and what you want the audience to experience..."
                            className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm leading-6 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                        />

                        <p className="mt-1 text-right text-xs text-gray-400">
                            {storyIdea.length}/5000
                        </p>
                    </div>

                    {/* Genre and visual style */}
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label
                                htmlFor="story-genre"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >
                                Story genre
                            </label>

                            <select
                                id="story-genre"
                                value={genre}
                                onChange={(event) =>
                                    setGenre(event.target.value)
                                }
                                disabled={isGenerating}
                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                            >
                                {genres.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="visual-style"
                                className="mb-2 block text-sm font-semibold text-gray-700"
                            >
                                Visual style
                            </label>

                            <select
                                id="visual-style"
                                value={visualStyle}
                                onChange={(event) =>
                                    setVisualStyle(event.target.value)
                                }
                                disabled={isGenerating}
                                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                            >
                                {visualStyles.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Scene count */}
                    <div>
                        <label
                            htmlFor="scene-count"
                            className="mb-2 block text-sm font-semibold text-gray-700"
                        >
                            Number of scenes:{" "}
                            <span className="text-purple-600">
                                {sceneCount}
                            </span>
                        </label>

                        <input
                            id="scene-count"
                            type="range"
                            min="3"
                            max="10"
                            step="1"
                            value={sceneCount}
                            onChange={(event) =>
                                setSceneCount(Number(event.target.value))
                            }
                            disabled={isGenerating}
                            className="w-full cursor-pointer accent-purple-600"
                        />

                        <div className="flex justify-between text-xs text-gray-400">
                            <span>3 scenes</span>
                            <span>10 scenes</span>
                        </div>
                    </div>

                    {/* Character selection */}
                    <div className="rounded-xl border border-purple-100 bg-purple-50/50 p-5">
                        <div className="mb-3">
                            <h3 className="font-semibold text-gray-800">
                                Character consistency
                            </h3>
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                Select saved characters to associate them with
                                the generated scenes. You can leave this empty
                                to create an ordinary story.
                            </p>
                        </div>

                        {characters?.length > 0 ? (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {characters.map((character) => (
                                    <label
                                        key={character._id}
                                        className={`flex cursor-pointer items-center gap-3 rounded-xl border bg-white p-3 transition ${selectedCharacterIds.includes(
                                            character._id
                                        )
                                            ? "border-purple-500 ring-2 ring-purple-100"
                                            : "border-gray-200 hover:border-purple-300"
                                            } ${isGenerating
                                                ? "cursor-not-allowed opacity-60"
                                                : ""
                                            }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCharacterIds.includes(
                                                character._id
                                            )}
                                            onChange={() =>
                                                handleCharacterToggle(
                                                    character._id
                                                )
                                            }
                                            disabled={isGenerating}
                                            className="h-4 w-4 accent-purple-600"
                                        />

                                        {character.referenceImageUrl ? (
                                            <img
                                                src={
                                                    character.referenceImageUrl
                                                }
                                                alt={character.name}
                                                className="h-11 w-11 rounded-full border border-gray-200 object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-lg font-bold text-purple-600">
                                                {character.name
                                                    ?.charAt(0)
                                                    .toUpperCase()}
                                            </div>
                                        )}

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-gray-800">
                                                {character.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {character.referenceImageUrl
                                                    ? "Visual reference available"
                                                    : "Description-based character"}
                                            </p>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <p className="rounded-lg bg-white p-4 text-sm text-gray-500">
                                No saved characters found. You can create
                                characters from the Characters page and use
                                them here later.
                            </p>
                        )}

                        {selectedCharacterIds.length > 0 && (
                            <p className="mt-3 text-xs font-medium text-purple-700">
                                {selectedCharacterIds.length} character(s)
                                selected
                            </p>
                        )}
                    </div>

                    {/* AI information */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <span className="text-xl">💡</span>
                        <div>
                            <p className="text-sm font-semibold text-blue-900">
                                Powered by your local AI
                            </p>
                            <p className="mt-1 text-xs leading-5 text-blue-700">
                                Story generation uses Ollama and Gemma running
                                on your computer. Make sure Ollama is running
                                before generating a story. Story generation
                                does not consume image credits.
                            </p>
                        </div>
                    </div>

                    {/* Generate button */}
                    <button
                        type="submit"
                        disabled={
                            isGenerating ||
                            !title.trim() ||
                            !storyIdea.trim()
                        }
                        className="flex w-full items-center justify-center gap-3 rounded-xl bg-linear-to-r from-purple-600 to-pink-500 px-6 py-4 text-sm font-bold text-white shadow-md transition hover:from-purple-700 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isGenerating ? (
                            <>
                                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                Generating your story...
                            </>
                        ) : (
                            <>
                                <span className="text-lg">✦</span>
                                Generate Storyboard
                            </>
                        )}
                    </button>

                    {isGenerating && (
                        <p className="text-center text-xs text-gray-500">
                            Your local AI is writing the story. This may take
                            a few minutes. Please keep this page open.
                        </p>
                    )}
                </form>
            </motion.section>

            {/* Saved storyboards */}
            <section className="mx-auto max-w-5xl">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Your Storyboards
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Your saved stories and their scenes.
                        </p>
                    </div>

                    <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
                        {storyboards?.length || 0} Projects
                    </span>
                </div>

                {isLoadingStoryboards ? (
                    <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
                        <span className="mx-auto mb-3 block h-8 w-8 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
                        <p className="text-sm text-gray-500">
                            Loading your storyboards...
                        </p>
                    </div>
                ) : storyboards?.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
                        <div className="mb-4 text-5xl">🎬</div>
                        <h3 className="text-lg font-semibold text-gray-800">
                            No storyboards yet
                        </h3>
                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                            Your generated stories will appear here. Start by
                            creating your first AI-powered storyboard above.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-5">
                        <AnimatePresence>
                            {storyboards.map((storyboard) => (
                                <motion.div
                                    key={storyboard._id}
                                    layout
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.97 }}
                                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                                >
                                    <div className="p-5 sm:p-6">
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleStoryboard(
                                                        storyboard._id
                                                    )
                                                }
                                                className="min-w-0 flex-1 text-left"
                                            >
                                                <div className="mb-2 flex flex-wrap items-center gap-2">
                                                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                                                        {storyboard.genre}
                                                    </span>
                                                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                        {storyboard.scenes?.length || 0} Scenes
                                                    </span>
                                                </div>

                                                <h3 className="text-xl font-bold text-gray-900">
                                                    {storyboard.title}
                                                </h3>

                                                <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                                                    {storyboard.synopsis}
                                                </p>

                                                <p className="mt-3 text-xs text-gray-400">
                                                    Created{" "}
                                                    {storyboard.createdAt
                                                        ? new Date(
                                                            storyboard.createdAt
                                                        ).toLocaleDateString()
                                                        : "Recently"}
                                                </p>
                                            </button>

                                            <div className="flex shrink-0 items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={(event) => {
                                                        comicTriggerRef.current = event.currentTarget;
                                                        setComicStoryboardId(storyboard._id);
                                                        setExpandedStoryboardId(null);
                                                        setExpandedSceneId(null);
                                                    }}
                                                    className="rounded-lg border border-purple-200 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100"
                                                >
                                                    Comic View
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            storyboard._id
                                                        )
                                                    }
                                                    disabled={
                                                        deletingId ===
                                                        storyboard._id
                                                    }
                                                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                >
                                                    {deletingId ===
                                                        storyboard._id
                                                        ? "Deleting..."
                                                        : "Delete"}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleStoryboard(
                                                            storyboard._id
                                                        )
                                                    }
                                                    className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                                                >
                                                    {expandedStoryboardId ===
                                                        storyboard._id
                                                        ? "Close"
                                                        : "View"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <AnimatePresence>
                                        {expandedStoryboardId ===
                                            storyboard._id && (
                                                <motion.div
                                                    initial={{
                                                        opacity: 0,
                                                        height: 0,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        height: "auto",
                                                    }}
                                                    exit={{
                                                        opacity: 0,
                                                        height: 0,
                                                    }}
                                                    className="border-t border-gray-200 bg-gray-50"
                                                >
                                                    <div className="p-5 sm:p-6">
                                                        <div className="mb-6">
                                                            <h4 className="mb-2 font-bold text-gray-900">
                                                                Story synopsis
                                                            </h4>
                                                            <p className="text-sm leading-7 text-gray-600">
                                                                {storyboard.synopsis}
                                                            </p>

                                                            <div className="mt-4 flex flex-wrap gap-2">
                                                                <span className="rounded-lg bg-white px-3 py-2 text-xs text-gray-600 shadow-sm">
                                                                    Style:{" "}
                                                                    {storyboard.visualStyle}
                                                                </span>
                                                                <span className="rounded-lg bg-white px-3 py-2 text-xs text-gray-600 shadow-sm">
                                                                    {storyboard.scenes?.length || 0} scenes
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <h4 className="mb-4 text-lg font-bold text-gray-900">
                                                            Story scenes
                                                        </h4>

                                                        <div className="space-y-3">
                                                            {(storyboard.scenes || []).map(
                                                                (scene, index) => {
                                                                    const sceneKey =
                                                                        `${storyboard._id}-${scene._id || index}`;

                                                                    const isExpanded =
                                                                        expandedSceneId ===
                                                                        sceneKey;

                                                                    return (
                                                                        <SceneCard
                                                                            key={sceneKey}
                                                                            storyboard={storyboard}
                                                                            scene={scene}
                                                                            index={index}
                                                                            sceneKey={sceneKey}
                                                                            isExpanded={isExpanded}
                                                                            setExpandedSceneId={setExpandedSceneId}
                                                                            editingSceneKey={editingSceneKey}
                                                                            sceneEditForm={sceneEditForm}
                                                                            setSceneEditForm={setSceneEditForm}
                                                                            savingScene={savingScene}
                                                                            reorderingScenes={reorderingScenes}
                                                                            generatingSceneKey={generatingSceneKey}
                                                                            handleEditScene={handleEditScene}
                                                                            handleCancelSceneEdit={handleCancelSceneEdit}
                                                                            handleSaveSceneEdit={handleSaveSceneEdit}
                                                                            handleMoveScene={handleMoveScene}
                                                                            handleGenerateSceneImage={handleGenerateSceneImage}
                                                                        />
                                                                    );
                                                                }
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {comicStoryboard && (
                    <ComicViewer
                        key={comicStoryboard._id}
                        storyboard={comicStoryboard}
                        comicLayout={comicLayout}
                        onLayoutChange={setComicLayout}
                        onClose={closeComicView}
                        returnFocusRef={comicTriggerRef}
                    />
                )}
            </section>
        </div>
    );
};

export default Storyboard;