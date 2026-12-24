import React, { useEffect, useRef, useState } from "react";

const ComicViewer = ({
    storyboard,
    comicLayout,
    onLayoutChange,
    onClose,
    returnFocusRef,
}) => {
    const [comicPage, setComicPage] = useState(0);
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [exportError, setExportError] = useState("");

    const comicCloseButtonRef = useRef(null);
    const comicPanelRef = useRef(null);
    const comicPageCountRef = useRef(1);
    const onCloseRef = useRef(onClose);
    const exportPagesRef = useRef(null);

    const comicScenes = storyboard.scenes || [];

    const comicPageCount = Math.max(
        1,
        Math.ceil(comicScenes.length / comicLayout)
    );

    const safeComicPage = Math.min(comicPage, comicPageCount - 1);

    const currentComicScenes = comicScenes.slice(
        safeComicPage * comicLayout,
        (safeComicPage + 1) * comicLayout
    );

    // Keep keyboard handlers synchronized with the latest values
    useEffect(() => {
        comicPageCountRef.current = comicPageCount;
        onCloseRef.current = onClose;
    }, [comicPageCount, onClose]);

    // Keyboard navigation, focus management and scroll locking
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                onCloseRef.current();
                return;
            }

            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                const lastPage = comicPageCountRef.current - 1;

                setComicPage((previous) => {
                    const current = Math.min(previous, lastPage);

                    return event.key === "ArrowLeft"
                        ? Math.max(0, current - 1)
                        : Math.min(lastPage, current + 1);
                });

                return;
            }

            if (event.key === "Tab") {
                const panel = comicPanelRef.current;

                if (!panel) return;

                const focusable = panel.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );

                if (focusable.length === 0) {
                    event.preventDefault();
                    return;
                }

                const first = focusable[0];
                const last = focusable[focusable.length - 1];
                const active = document.activeElement;
                const isInside = panel.contains(active);

                if (event.shiftKey && (active === first || !isInside)) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && (active === last || !isInside)) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        comicCloseButtonRef.current?.focus();

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            returnFocusRef?.current?.focus?.();
        };
    }, [returnFocusRef]);

    // Export the complete storyboard as a multi-page PDF
    const handleExportPDF = async () => {
        if (isExporting || comicScenes.length === 0) return;

        setIsExporting(true);
        setExportProgress(0);
        setExportError("");

        try {
            // Load PDF libraries only when the user exports
            const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
                import("html2canvas"),
                import("jspdf"),
            ]);

            const exportContainer = exportPagesRef.current;

            if (!exportContainer) {
                throw new Error("Comic export content is unavailable.");
            }

            const pages = Array.from(
                exportContainer.querySelectorAll("[data-comic-export-page]")
            );

            if (pages.length === 0) {
                throw new Error("No comic pages were found to export.");
            }

            // Wait for Cloudinary images to load before capturing pages
            const images = Array.from(exportContainer.querySelectorAll("img"));

            await Promise.all(
                images.map(async (img) => {
                    if (!img.complete) {
                        await new Promise((resolve) => {
                            img.addEventListener("load", resolve, { once: true });
                            img.addEventListener("error", resolve, { once: true });
                        });
                    }

                    if (img.complete && img.naturalWidth > 0 && img.decode) {
                        try {
                            await img.decode();
                        } catch {
                            // Continue; html2canvas will handle the image result.
                        }
                    }
                })
            );

            const pdf = new jsPDF({
                orientation: "landscape",
                unit: "mm",
                format: "a4",
                compress: true,
            });

            const pageWidth = 297;
            const pageHeight = 210;

            for (let index = 0; index < pages.length; index += 1) {
                setExportProgress(index + 1);

                const canvas = await html2canvas(pages[index], {
                    scale: 1.5,
                    useCORS: true,
                    allowTaint: false,
                    backgroundColor: "#f3f4f6",
                    logging: false,
                    windowWidth: 1120,
                });

                const imageData = canvas.toDataURL("image/jpeg", 0.92);

                const imageRatio = canvas.width / canvas.height;
                const pageRatio = pageWidth / pageHeight;

                let renderWidth = pageWidth;
                let renderHeight = pageHeight;
                let offsetX = 0;
                let offsetY = 0;

                if (imageRatio > pageRatio) {
                    renderHeight = pageWidth / imageRatio;
                    offsetY = (pageHeight - renderHeight) / 2;
                } else {
                    renderWidth = pageHeight * imageRatio;
                    offsetX = (pageWidth - renderWidth) / 2;
                }

                if (index > 0) {
                    pdf.addPage("a4", "landscape");
                }

                pdf.addImage(
                    imageData,
                    "JPEG",
                    offsetX,
                    offsetY,
                    renderWidth,
                    renderHeight,
                    undefined,
                    "FAST"
                );

                canvas.width = 0;
                canvas.height = 0;
            }

            const safeTitle = (storyboard.title || "comic-storyboard")
                .replace(/[^a-z0-9-_]+/gi, "-")
                .replace(/^-|-$/g, "")
                .toLowerCase();

            pdf.save(`${safeTitle || "comic-storyboard"}.pdf`);
        } catch (error) {
            console.error("Comic PDF export failed:", error);

            setExportError(
                error?.message ||
                "Unable to export the comic. Please try again."
            );
        } finally {
            setIsExporting(false);
        }
    };

    // Export page layout: one hidden section for every comic page
    const exportGridColumns =
        comicLayout === 1
            ? "1fr"
            : comicLayout === 3
                ? "repeat(3, minmax(0, 1fr))"
                : "repeat(2, minmax(0, 1fr))";

    return (
        <>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={`Comic view: ${storyboard.title}`}
                onClick={onClose}
                className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/80 p-3 sm:p-6"
            >
                <div
                    ref={comicPanelRef}
                    onClick={(event) => event.stopPropagation()}
                    className="my-auto w-full max-w-6xl rounded-2xl bg-gray-100 p-4 shadow-2xl sm:p-6"
                >
                    {/* Modal header */}
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
                                {storyboard.title}
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                Comic Studio - Page {safeComicPage + 1} of{" "}
                                {comicPageCount}
                            </p>
                        </div>

                        <button
                            ref={comicCloseButtonRef}
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                        >
                            Close
                        </button>
                    </div>

                    {/* Layout selector */}
                    <div className="mb-5 flex flex-wrap items-center gap-2">
                        <span className="mr-2 text-sm font-semibold text-gray-700">
                            Panels per page:
                        </span>

                        {[1, 2, 3, 4].map((layout) => (
                            <button
                                key={layout}
                                type="button"
                                aria-pressed={comicLayout === layout}
                                aria-label={`${layout} panel${layout > 1 ? "s" : ""} per page`}
                                onClick={() => {
                                    setComicPage(
                                        Math.floor(
                                            (safeComicPage * comicLayout) / layout
                                        )
                                    );

                                    onLayoutChange(layout);
                                }}
                                className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${comicLayout === layout
                                        ? "bg-purple-600 text-white"
                                        : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-200"
                                    }`}
                            >
                                {layout}
                            </button>
                        ))}
                    </div>

                    {/* PDF export controls */}
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={handleExportPDF}
                            disabled={isExporting || comicScenes.length === 0}
                            className="rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isExporting ? "Exporting PDF..." : "Export Comic PDF"}
                        </button>

                        {isExporting && (
                            <span
                                className="text-sm font-medium text-gray-600"
                                aria-live="polite"
                            >
                                Preparing page {exportProgress} of{" "}
                                {comicPageCount}...
                            </span>
                        )}
                    </div>

                    {exportError && (
                        <div
                            role="alert"
                            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                        >
                            {exportError}
                        </div>
                    )}

                    {/* Current comic page */}
                    <div
                        className={`grid gap-4 ${comicLayout === 1
                                ? "grid-cols-1"
                                : comicLayout === 2
                                    ? "grid-cols-1 sm:grid-cols-2"
                                    : comicLayout === 3
                                        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                                        : "grid-cols-1 sm:grid-cols-2"
                            }`}
                    >
                        {currentComicScenes.map((scene, index) => (
                            <article
                                key={scene._id || index}
                                className="overflow-hidden rounded-xl border-2 border-gray-300 bg-white shadow-md"
                            >
                                {scene.imageUrl ? (
                                    <img
                                        src={scene.imageUrl}
                                        alt={scene.title}
                                        loading="lazy"
                                        className="aspect-video w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex aspect-video flex-col items-center justify-center bg-gray-200 text-gray-500">
                                        <span className="mb-2 text-4xl">
                                            Image
                                        </span>
                                        <p className="text-sm font-semibold">
                                            No image yet
                                        </p>
                                    </div>
                                )}

                                <div className="p-4">
                                    <p className="mb-2 text-xs font-bold uppercase tracking-wide text-purple-600">
                                        Scene{" "}
                                        {scene.sceneNumber ||
                                            safeComicPage * comicLayout +
                                            index +
                                            1}
                                    </p>

                                    <h3 className="mb-2 text-base font-bold text-gray-900">
                                        {scene.title}
                                    </h3>

                                    <p className="mb-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                                        {scene.description}
                                    </p>

                                    {scene.dialogue?.trim() && (
                                        <div className="relative mt-4 rounded-2xl border border-purple-200 bg-purple-50 p-4 text-sm italic text-purple-900 shadow-sm">
                                            <span className="absolute -top-2 left-5 h-4 w-4 rotate-45 border-l border-t border-purple-200 bg-purple-50" />

                                            <p className="relative">
                                                &ldquo;{scene.dialogue}&rdquo;
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* Page navigation */}
                    <div className="mt-6 flex items-center justify-between gap-3">
                        <button
                            type="button"
                            onClick={() =>
                                setComicPage(Math.max(0, safeComicPage - 1))
                            }
                            disabled={safeComicPage === 0}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="text-sm font-semibold text-gray-600">
                            {safeComicPage + 1} / {comicPageCount}
                        </span>

                        <button
                            type="button"
                            onClick={() =>
                                setComicPage(
                                    Math.min(
                                        comicPageCount - 1,
                                        safeComicPage + 1
                                    )
                                )
                            }
                            disabled={safeComicPage >= comicPageCount - 1}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* Hidden export pages - rendered offscreen for PDF capture */}
            <div
                ref={exportPagesRef}
                aria-hidden="true"
                style={{
                    position: "fixed",
                    left: "-12000px",
                    top: 0,
                    width: "1120px",
                    pointerEvents: "none",
                    zIndex: -1,
                }}
            >
                {Array.from(
                    { length: comicPageCount },
                    (_, pageIndex) => {
                        const pageScenes = comicScenes.slice(
                            pageIndex * comicLayout,
                            (pageIndex + 1) * comicLayout
                        );

                        return (
                            <section
                                key={`export-page-${pageIndex}`}
                                data-comic-export-page
                                style={{
                                    width: "1120px",
                                    minHeight: "790px",
                                    boxSizing: "border-box",
                                    padding: "32px",
                                    backgroundColor: "#f3f4f6",
                                    color: "#111827",
                                    fontFamily: "Arial, sans-serif",
                                }}
                            >
                                <header
                                    style={{
                                        marginBottom: "24px",
                                        paddingBottom: "16px",
                                        borderBottom: "2px solid #d1d5db",
                                    }}
                                >
                                    <h1
                                        style={{
                                            margin: 0,
                                            fontSize: "30px",
                                            fontWeight: 800,
                                            color: "#111827",
                                        }}
                                    >
                                        {storyboard.title}
                                    </h1>

                                    <p
                                        style={{
                                            margin: "8px 0 0",
                                            fontSize: "13px",
                                            color: "#6b7280",
                                        }}
                                    >
                                        Comic Studio | Page {pageIndex + 1} of{" "}
                                        {comicPageCount}
                                    </p>
                                </header>

                                <div
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: exportGridColumns,
                                        gap: "18px",
                                        alignItems: "start",
                                    }}
                                >
                                    {pageScenes.map((scene, sceneIndex) => (
                                        <article
                                            key={
                                                scene._id ||
                                                `${pageIndex}-${sceneIndex}`
                                            }
                                            style={{
                                                minWidth: 0,
                                                overflow: "hidden",
                                                border: "2px solid #d1d5db",
                                                borderRadius: "12px",
                                                backgroundColor: "#ffffff",
                                                boxShadow:
                                                    "0 2px 5px rgba(0,0,0,0.08)",
                                                breakInside: "avoid",
                                            }}
                                        >
                                            {scene.imageUrl ? (
                                                <>
                                                    <img
                                                        src={scene.imageUrl}
                                                        alt={scene.title || "Comic scene"}
                                                        crossOrigin="anonymous"
                                                        style={{
                                                            display: "block",
                                                            width: "100%",
                                                            height: "auto",
                                                            aspectRatio: "16 / 9",
                                                            objectFit: "cover",
                                                            backgroundColor: "#e5e7eb",
                                                        }}
                                                        onError={(event) => {
                                                            event.currentTarget.style.display =
                                                                "none";

                                                            const placeholder =
                                                                event.currentTarget
                                                                    .nextElementSibling;

                                                            if (placeholder) {
                                                                placeholder.style.display =
                                                                    "flex";
                                                            }
                                                        }}
                                                    />

                                                    <div
                                                        style={{
                                                            display: "none",
                                                            height: "180px",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            backgroundColor:
                                                                "#e5e7eb",
                                                            color: "#6b7280",
                                                            fontSize: "15px",
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        Image unavailable
                                                    </div>
                                                </>
                                            ) : (
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        height: "180px",
                                                        alignItems: "center",
                                                        justifyContent: "center",
                                                        backgroundColor:
                                                            "#e5e7eb",
                                                        color: "#6b7280",
                                                        fontSize: "15px",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    No image yet
                                                </div>
                                            )}

                                            <div style={{ padding: "16px" }}>
                                                <p
                                                    style={{
                                                        margin: "0 0 8px",
                                                        fontSize: "11px",
                                                        fontWeight: 800,
                                                        letterSpacing: "1px",
                                                        textTransform:
                                                            "uppercase",
                                                        color: "#9333ea",
                                                    }}
                                                >
                                                    Scene{" "}
                                                    {scene.sceneNumber ||
                                                        pageIndex * comicLayout +
                                                        sceneIndex +
                                                        1}
                                                </p>

                                                <h2
                                                    style={{
                                                        margin: "0 0 10px",
                                                        fontSize: "18px",
                                                        fontWeight: 800,
                                                        color: "#111827",
                                                        overflowWrap: "anywhere",
                                                    }}
                                                >
                                                    {scene.title}
                                                </h2>

                                                <p
                                                    style={{
                                                        margin: "0 0 12px",
                                                        fontSize: "13px",
                                                        lineHeight: 1.6,
                                                        color: "#4b5563",
                                                        whiteSpace: "pre-wrap",
                                                        overflowWrap: "anywhere",
                                                    }}
                                                >
                                                    {scene.description}
                                                </p>

                                                {scene.dialogue?.trim() && (
                                                    <div
                                                        style={{
                                                            marginTop: "12px",
                                                            padding: "12px 14px",
                                                            border: "1px solid #e9d5ff",
                                                            borderRadius: "14px",
                                                            backgroundColor:
                                                                "#faf5ff",
                                                            color: "#581c87",
                                                            fontSize: "13px",
                                                            lineHeight: 1.5,
                                                            fontStyle: "italic",
                                                            overflowWrap:
                                                                "anywhere",
                                                        }}
                                                    >
                                                        &ldquo;{scene.dialogue}
                                                        &rdquo;
                                                    </div>
                                                )}
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        );
                    }
                )}
            </div>
        </>
    );
};

export default ComicViewer;