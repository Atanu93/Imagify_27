import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const SceneCard = ({
    storyboard,
    scene,
    index,
    sceneKey,
    isExpanded,
    setExpandedSceneId,
    editingSceneKey,
    sceneEditForm,
    setSceneEditForm,
    savingScene,
    reorderingScenes,
    generatingSceneKey,
    handleEditScene,
    handleCancelSceneEdit,
    handleSaveSceneEdit,
    handleMoveScene,
    handleGenerateSceneImage,
}) => {
    return (
        <div
            className="overflow-hidden rounded-xl border border-gray-200 bg-white"
        >
            <button
                type="button"
                onClick={() =>
                    setExpandedSceneId(
                        isExpanded
                            ? null
                            : sceneKey
                    )
                }
                className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-purple-50/50"
            >
                <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">
                        {scene.sceneNumber ||
                            index + 1}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-800">
                            {scene.title}
                        </p>
                        <p className="text-xs text-gray-400">
                            Scene{" "}
                            {scene.sceneNumber ||
                                index + 1}
                        </p>
                    </div>
                </div>

                <span className="shrink-0 text-gray-400">
                    {isExpanded
                        ? "−"
                        : "+"}
                </span>
            </button>

            <AnimatePresence>
                {isExpanded && (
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
                        className="border-t border-gray-100"
                    >
                        <div className="space-y-4 p-4">
                            {editingSceneKey === sceneKey ? (
                                <div className="space-y-4">
                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
                                            Scene title
                                        </label>
                                        <input
                                            type="text"
                                            value={sceneEditForm.title}
                                            onChange={(event) =>
                                                setSceneEditForm((previous) => ({
                                                    ...previous,
                                                    title: event.target.value,
                                                }))
                                            }
                                            maxLength={150}
                                            disabled={savingScene}
                                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                                        />
                                        <p className="mt-1 text-right text-xs text-gray-400">
                                            {sceneEditForm.title.length}/150
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
                                            Scene description
                                        </label>
                                        <textarea
                                            value={sceneEditForm.description}
                                            onChange={(event) =>
                                                setSceneEditForm((previous) => ({
                                                    ...previous,
                                                    description: event.target.value,
                                                }))
                                            }
                                            maxLength={3000}
                                            rows={4}
                                            disabled={savingScene}
                                            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm leading-6 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                                        />
                                        <p className="mt-1 text-right text-xs text-gray-400">
                                            {sceneEditForm.description.length}/3000
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
                                            Dialogue
                                        </label>
                                        <textarea
                                            value={sceneEditForm.dialogue}
                                            onChange={(event) =>
                                                setSceneEditForm((previous) => ({
                                                    ...previous,
                                                    dialogue: event.target.value,
                                                }))
                                            }
                                            maxLength={2000}
                                            rows={3}
                                            disabled={savingScene}
                                            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm leading-6 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                                        />
                                        <p className="mt-1 text-right text-xs text-gray-400">
                                            {sceneEditForm.dialogue.length}/2000
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-gray-500">
                                            Image generation prompt
                                        </label>
                                        <textarea
                                            value={sceneEditForm.imagePrompt}
                                            onChange={(event) =>
                                                setSceneEditForm((previous) => ({
                                                    ...previous,
                                                    imagePrompt: event.target.value,
                                                }))
                                            }
                                            maxLength={3000}
                                            rows={4}
                                            disabled={savingScene}
                                            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm leading-6 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 disabled:bg-gray-100"
                                        />
                                        <p className="mt-1 text-right text-xs text-gray-400">
                                            {sceneEditForm.imagePrompt.length}/3000
                                        </p>
                                    </div>

                                    {/* Save and cancel */}
                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSaveSceneEdit(
                                                    storyboard._id,
                                                    scene._id
                                                )
                                            }
                                            disabled={
                                                savingScene ||
                                                !sceneEditForm.title.trim() ||
                                                !sceneEditForm.description.trim() ||
                                                !sceneEditForm.imagePrompt.trim()
                                            }
                                            className="rounded-lg bg-purple-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {savingScene ? "Saving..." : "Save Changes"}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={handleCancelSceneEdit}
                                            disabled={savingScene}
                                            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h5 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-400">
                                            Scene description
                                        </h5>
                                        <p className="text-sm leading-6 text-gray-700">
                                            {scene.description}
                                        </p>
                                    </div>

                                    <div>
                                        <h5 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-400">
                                            Dialogue
                                        </h5>
                                        <p className="whitespace-pre-wrap rounded-lg bg-purple-50 p-3 text-sm italic leading-6 text-gray-700">
                                            {scene.dialogue || "No dialogue generated."}
                                        </p>
                                    </div>

                                    <div>
                                        <h5 className="mb-1 text-xs font-bold uppercase tracking-wide text-gray-400">
                                            Image generation prompt
                                        </h5>
                                        <p className="rounded-lg bg-gray-50 p-3 text-sm leading-6 text-gray-600">
                                            {scene.imagePrompt}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleEditScene(scene, sceneKey)}
                                        disabled={
                                            generatingSceneKey !== null ||
                                            scene.generationStatus === "generating"
                                        }
                                        className="rounded-lg border border-purple-200 bg-purple-50 px-4 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        Edit Scene
                                    </button>

                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleMoveScene(
                                                    storyboard._id,
                                                    storyboard.scenes,
                                                    index,
                                                    -1
                                                )
                                            }
                                            disabled={
                                                reorderingScenes ||
                                                generatingSceneKey !== null ||
                                                savingScene ||
                                                editingSceneKey !== null ||
                                                index === 0 ||
                                                storyboard.scenes.some(
                                                    (item) => item.generationStatus === "generating"
                                                )
                                            }
                                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ↑ Move Up
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleMoveScene(
                                                    storyboard._id,
                                                    storyboard.scenes,
                                                    index,
                                                    1
                                                )
                                            }
                                            disabled={
                                                reorderingScenes ||
                                                generatingSceneKey !== null ||
                                                savingScene ||
                                                editingSceneKey !== null ||
                                                index === storyboard.scenes.length - 1 ||
                                                storyboard.scenes.some(
                                                    (item) => item.generationStatus === "generating"
                                                )
                                            }
                                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ↓ Move Down
                                        </button>
                                    </div>
                                </>
                            )}

                            <div className="space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${scene.generationStatus === "completed"
                                            ? "bg-green-100 text-green-700"
                                            : scene.generationStatus === "failed"
                                                ? "bg-red-100 text-red-700"
                                                : "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        Image: {scene.generationStatus || "pending"}
                                    </span>

                                    {scene.imageUrl && (
                                        <a
                                            href={scene.imageUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-xs font-semibold text-purple-600 hover:underline"
                                        >
                                            View generated image
                                        </a>
                                    )}
                                </div>

                                {scene.imageUrl && (
                                    <img
                                        src={scene.imageUrl}
                                        alt={`Scene ${scene.sceneNumber || index + 1}: ${scene.title}`}
                                        loading="lazy"
                                        className="w-full max-w-2xl rounded-xl border border-gray-200 object-cover shadow-sm"
                                    />
                                )}

                                {scene.generationStatus !== "completed" && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleGenerateSceneImage(
                                                storyboard._id,
                                                scene._id,
                                                sceneKey,
                                                scene.generationStatus === "completed"
                                            )
                                        }
                                        disabled={
                                            generatingSceneKey !== null ||
                                            scene.generationStatus === "generating"
                                        }
                                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-purple-600 to-pink-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:from-purple-700 hover:to-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {generatingSceneKey === sceneKey ||
                                            scene.generationStatus === "generating" ? (
                                            <>
                                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                Generating scene image...
                                            </>
                                        ) : scene.generationStatus === "completed" ? (
                                            "Regenerate Scene Image"
                                        ) : scene.generationStatus === "failed" ? (
                                            "Retry Scene Image"
                                        ) : (
                                            "Generate Scene Image"
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SceneCard;