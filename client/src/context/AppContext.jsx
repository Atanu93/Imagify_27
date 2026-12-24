import {
    createContext,
    useCallback,
    useEffect,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

export const AppContext = createContext();

const AppContextProvider = ({ children }) => {
    const navigate = useNavigate();

    // --------------------------------------------------
    // State
    // --------------------------------------------------
    const [user, setUser] = useState(null);
    const [showLogin, setShowLogin] = useState(false);

    const [token, setToken] = useState(
        () => localStorage.getItem("token") || ""
    );

    const [credit, setCredit] = useState(0);

    const [isLoadingUser, setIsLoadingUser] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const [history, setHistory] = useState([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);

    const [characters, setCharacters] = useState([]);
    const [isLoadingCharacters, setIsLoadingCharacters] = useState(false);

    // Storyboard state
    const [storyboards, setStoryboards] = useState([]);
    const [isLoadingStoryboards, setIsLoadingStoryboards] = useState(false);

    const [characterReferenceUploadProgress, setCharacterReferenceUploadProgress] =
        useState(0);

    // --------------------------------------------------
    // Environment
    // --------------------------------------------------
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    // --------------------------------------------------
    // Validate backend URL
    // --------------------------------------------------
    useEffect(() => {
        if (!backendUrl) {
            console.error(
                "VITE_BACKEND_URL is missing from your .env file."
            );
        }
    }, [backendUrl]);

    // --------------------------------------------------
    // Logout / Clear Authentication
    // --------------------------------------------------
    const logout = useCallback(() => {
        localStorage.removeItem("token");

        setToken("");
        setUser(null);
        setCredit(0);
        setHistory([]);
        setCharacters([]);
        setShowLogin(false);
    }, []);

    // --------------------------------------------------
    // Handle expired / invalid token
    // --------------------------------------------------
    const handleAuthFailure = useCallback(() => {
        localStorage.removeItem("token");

        setToken("");
        setUser(null);
        setCredit(0);
        setHistory([]);
        setCharacters([]);
        setShowLogin(true);
    }, []);

    // --------------------------------------------------
    // Load User + Credits
    // --------------------------------------------------
    const loadCreditsData = useCallback(async () => {
        if (!token) {
            setUser(null);
            setCredit(0);
            return;
        }

        if (!backendUrl) {
            toast.error("Backend URL is not configured.");
            return;
        }

        setIsLoadingUser(true);

        try {
            const { data } = await axios.get(
                `${backendUrl}/api/user/credits`,
                {
                    headers: {
                        token,
                    },
                    timeout: 15000,
                }
            );

            if (!data?.success) {
                toast.error(
                    data?.message || "Unable to load user details."
                );

                return;
            }

            setUser(data.user || null);
            setCredit(
                typeof data.credits === "number"
                    ? data.credits
                    : 0
            );
        } catch (error) {
            console.error(
                "Load Credits Error:",
                error.response?.data || error.message
            );

            // Invalid / expired JWT
            if (error.response?.status === 401) {
                handleAuthFailure();
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to load account details."
            );
        } finally {
            setIsLoadingUser(false);
        }
    }, [backendUrl, token, handleAuthFailure]);

    // --------------------------------------------------
    // Load Generation History
    // --------------------------------------------------
    const loadHistory = useCallback(async () => {
        if (!token) {
            setHistory([]);
            return;
        }

        if (!backendUrl) {
            toast.error("Backend URL is not configured.");
            return;
        }

        setIsLoadingHistory(true);

        try {
            const { data } = await axios.get(
                `${backendUrl}/api/history`,
                {
                    headers: {
                        token,
                    },
                    timeout: 15000,
                }
            );

            if (!data?.success) {
                toast.error(
                    data?.message || "Unable to load history."
                );

                return;
            }

            setHistory(data.history || []);
        } catch (error) {
            console.error(
                "Load History Error:",
                error.response?.data || error.message
            );

            // Invalid / expired JWT
            if (error.response?.status === 401) {
                handleAuthFailure();
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to load your generation history."
            );
        } finally {
            setIsLoadingHistory(false);
        }
    }, [backendUrl, token, handleAuthFailure]);

    // --------------------------------------------------
    // Load Characters
    // --------------------------------------------------
    const loadCharacters = useCallback(async () => {
        if (!token) {
            setCharacters([]);
            return;
        }

        if (!backendUrl) {
            toast.error("Backend URL is not configured.");
            return;
        }

        setIsLoadingCharacters(true);

        try {
            const { data } = await axios.get(
                `${backendUrl}/api/character`,
                {
                    headers: {
                        token,
                    },
                    timeout: 15000,
                }
            );

            if (!data?.success) {
                toast.error(
                    data?.message || "Unable to load characters."
                );

                return;
            }

            setCharacters(data.characters || []);
        } catch (error) {
            console.error(
                "Load Characters Error:",
                error.response?.data || error.message
            );

            if (error.response?.status === 401) {
                handleAuthFailure();
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to load your characters."
            );
        } finally {
            setIsLoadingCharacters(false);
        }
    }, [backendUrl, token, handleAuthFailure]);

    // --------------------------------------------------
    // Create Character
    // Returns the created character or null
    // --------------------------------------------------
    const createCharacter = useCallback(
        async ({ name, description, file }) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            const cleanName = name?.trim();
            const cleanDescription = description?.trim();

            if (!cleanName || !cleanDescription) {
                toast.error("Please enter a name and description.");
                return null;
            }

            if (!backendUrl) {
                toast.error("Backend URL is not configured.");
                return null;
            }

            try {
                const formData = new FormData();
                formData.append("name", cleanName);
                formData.append("description", cleanDescription);

                if (file) {
                    formData.append("referenceImage", file);
                }

                const { data } = await axios.post(
                    `${backendUrl}/api/character`,
                    formData,
                    {
                        headers: {
                            token,
                        },
                        timeout: 30000,
                    }
                );

                if (!data?.success) {
                    toast.error(
                        data?.message || "Unable to create character."
                    );
                    return null;
                }

                setCharacters((prev) => [data.character, ...prev]);
                toast.success("Character created!");

                return data.character;
            } catch (error) {
                console.error(
                    "Create Character Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to create character."
                );

                return null;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );



    // --------------------------------------------------
    // Load Storyboards
    // --------------------------------------------------
    const loadStoryboards = useCallback(async () => {
        if (!token) {
            setStoryboards([]);
            return;
        }

        if (!backendUrl) {
            toast.error("Backend URL is not configured.");
            return;
        }

        setIsLoadingStoryboards(true);

        try {
            const { data } = await axios.get(
                `${backendUrl}/api/storyboard`,
                {
                    headers: { token },
                    timeout: 30000,
                }
            );

            if (!data?.success) {
                toast.error(
                    data?.message || "Unable to load storyboards."
                );
                return;
            }

            setStoryboards(data.storyboards || []);

        } catch (error) {
            console.error(
                "Load Storyboards Error:",
                error.response?.data || error.message
            );

            if (error.response?.status === 401) {
                handleAuthFailure();
                return;
            }

            toast.error(
                error.response?.data?.message ||
                "Unable to load your storyboards."
            );
        } finally {
            setIsLoadingStoryboards(false);
        }
    }, [backendUrl, token, handleAuthFailure]);


    // --------------------------------------------------
    // Generate Storyboard
    // Returns created storyboard or null
    // --------------------------------------------------
    const generateStoryboard = useCallback(
        async ({
            title,
            storyIdea,
            genre,
            visualStyle,
            sceneCount,
            characterIds = [],
        }) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (!backendUrl) {
                toast.error("Backend URL is not configured.");
                return null;
            }

            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/storyboard/generate`,
                    {
                        title,
                        storyIdea,
                        genre,
                        visualStyle,
                        sceneCount,
                        characterIds,
                    },
                    {
                        headers: { token },
                        timeout: 180000,
                    }
                );

                if (!data?.success || !data.storyboard) {
                    toast.error(
                        data?.message || "Unable to generate storyboard."
                    );
                    return null;
                }

                setStoryboards((prev) => [
                    data.storyboard,
                    ...prev.filter(
                        (item) => item._id !== data.storyboard._id
                    ),
                ]);

                toast.success("Storyboard generated successfully!");

                return data.storyboard;
            } catch (error) {
                console.error(
                    "Generate Storyboard Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Unable to generate storyboard. Please try again."
                );

                return null;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );


    // --------------------------------------------------
    // Generate Storyboard Scene Image
    // Returns updated storyboard or null
    // --------------------------------------------------
    const generateStoryboardSceneImage = useCallback(
        async (storyboardId, sceneId, regenerate = false) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (!backendUrl || !storyboardId || !sceneId) {
                toast.error("Unable to generate scene image.");
                return null;
            }

            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/storyboard/${storyboardId}/scenes/${sceneId}/generate-image`,
                    { regenerate },
                    {
                        headers: { token },
                        timeout: 180000,
                    }
                );

                if (!data?.success || !data.storyboard) {
                    toast.error(data?.message || "Scene image generation failed.");
                    return null;
                }

                setStoryboards((prev) =>
                    prev.map((item) =>
                        item._id === data.storyboard._id
                            ? data.storyboard
                            : item
                    )
                );

                if (typeof data.creditBalance === "number") {
                    setCredit(data.creditBalance);
                } else {
                    await loadCreditsData();
                }

                toast.success(
                    regenerate
                        ? "Scene image regenerated successfully!"
                        : "Scene image generated successfully!"
                );

                return data.storyboard;
            } catch (error) {
                console.error("Generate storyboard scene image error:", error);

                if (typeof error.response?.data?.creditBalance === "number") {
                    setCredit(error.response.data.creditBalance);
                }

                if (error.response?.status === 401) {
                    handleAuthFailure();
                }

                toast.error(
                    error.response?.data?.message ||
                    "Unable to generate scene image."
                );

                return null;
            }
        },
        [backendUrl, token, loadCreditsData, handleAuthFailure]
    );


    // --------------------------------------------------
    // Update Storyboard Scene
    // Returns updated storyboard or null
    // --------------------------------------------------
    const updateStoryboardScene = useCallback(
        async (storyboardId, sceneId, updates) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (!backendUrl || !storyboardId || !sceneId) {
                toast.error("Unable to update storyboard scene.");
                return null;
            }

            try {
                const { data } = await axios.patch(
                    `${backendUrl}/api/storyboard/${storyboardId}/scenes/${sceneId}`,
                    updates,
                    {
                        headers: { token },
                        timeout: 30000,
                    }
                );

                if (!data?.success || !data.storyboard) {
                    toast.error(
                        data?.message || "Unable to update scene."
                    );
                    return null;
                }

                setStoryboards((prev) =>
                    prev.map((item) =>
                        item._id === data.storyboard._id
                            ? data.storyboard
                            : item
                    )
                );

                toast.success("Scene updated successfully!");

                return data.storyboard;
            } catch (error) {
                console.error(
                    "Update Storyboard Scene Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Unable to update storyboard scene."
                );

                return null;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );

    // --------------------------------------------------
    // Reorder Storyboard Scenes
    // Returns updated storyboard or null
    // --------------------------------------------------
    const reorderStoryboardScenes = useCallback(
        async (storyboardId, sceneIds) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (
                !backendUrl ||
                !storyboardId ||
                !Array.isArray(sceneIds) ||
                sceneIds.length === 0
            ) {
                toast.error("Unable to reorder storyboard scenes.");
                return null;
            }

            try {
                const { data } = await axios.patch(
                    `${backendUrl}/api/storyboard/${storyboardId}/scenes/reorder`,
                    { sceneIds },
                    {
                        headers: { token },
                        timeout: 30000,
                    }
                );

                if (!data?.success || !data.storyboard) {
                    toast.error(
                        data?.message || "Unable to reorder scenes."
                    );
                    return null;
                }

                setStoryboards((prev) =>
                    prev.map((item) =>
                        item._id === data.storyboard._id
                            ? data.storyboard
                            : item
                    )
                );

                toast.success("Scenes reordered successfully!");

                return data.storyboard;
            } catch (error) {
                console.error(
                    "Reorder Storyboard Scenes Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Unable to reorder storyboard scenes."
                );

                return null;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );

    // --------------------------------------------------
    // Delete Storyboard
    // Returns true/false
    // --------------------------------------------------
    const deleteStoryboard = useCallback(
        async (storyboardId) => {
            if (!token || !backendUrl || !storyboardId) {
                return false;
            }

            try {
                const { data } = await axios.delete(
                    `${backendUrl}/api/storyboard/${storyboardId}`,
                    {
                        headers: { token },
                        timeout: 30000,
                    }
                );

                if (!data?.success) {
                    toast.error(
                        data?.message || "Unable to delete storyboard."
                    );
                    return false;
                }

                setStoryboards((prev) =>
                    prev.filter((item) => item._id !== storyboardId)
                );

                toast.success("Storyboard deleted successfully.");

                return true;

            } catch (error) {
                console.error(
                    "Delete Storyboard Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return false;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to delete storyboard."
                );

                return false;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );


    // --------------------------------------------------
    // Delete Character
    // Returns true/false
    // --------------------------------------------------
    const deleteCharacter = useCallback(
        async (characterId) => {
            if (!token || !backendUrl || !characterId) {
                return false;
            }

            try {
                const { data } = await axios.delete(
                    `${backendUrl}/api/character/${characterId}`,
                    {
                        headers: {
                            token,
                        },
                    }
                );

                if (!data?.success) {
                    toast.error(
                        data?.message || "Unable to delete character."
                    );
                    return false;
                }

                setCharacters((prev) =>
                    prev.filter((c) => c._id !== characterId)
                );

                return true;
            } catch (error) {
                console.error(
                    "Delete Character Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return false;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to delete character."
                );

                return false;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );

    // --------------------------------------------------
    // Generate Image (Text -> Image)
    // Returns { resultImage, imageUrl } or null
    // --------------------------------------------------
    const generateImage = useCallback(
        async (prompt, characterId = null) => {
            // User is not logged in
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            // Prompt validation
            const cleanPrompt = prompt?.trim();

            if (!cleanPrompt) {
                toast.error("Please enter a prompt.");
                return null;
            }

            // Backend validation
            if (!backendUrl) {
                toast.error("Backend URL is not configured.");
                return null;
            }

            // Prevent duplicate requests
            if (isGenerating) {
                return null;
            }

            setIsGenerating(true);

            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/image/generate-image`,
                    {
                        prompt: cleanPrompt,
                        characterId: characterId || undefined,
                    },
                    {
                        headers: {
                            token,
                        },
                        timeout: 120000,
                    }
                );

                // Backend returned an error
                if (!data?.success) {
                    toast.error(
                        data?.message ||
                        "Image generation failed."
                    );

                    // Update credit value if backend returned it
                    if (
                        typeof data?.creditBalance === "number"
                    ) {
                        setCredit(data.creditBalance);
                    }

                    // No credits left
                    if (
                        typeof data?.creditBalance === "number" &&
                        data.creditBalance <= 0
                    ) {
                        navigate("/buy-credit");
                    }

                    return null;
                }

                // Successful image generation
                if (!data.resultImage) {
                    toast.error(
                        "Image was generated but no image data was returned."
                    );

                    return null;
                }

                // Refresh latest user/credit information
                await loadCreditsData();

                return {
                    resultImage: data.resultImage,
                    imageUrl: data.imageUrl || null,
                };
            } catch (error) {
                console.error(
                    "Generate Image Error:",
                    error.response?.data || error.message
                );

                const status = error.response?.status;

                // JWT expired / invalid
                if (status === 401) {
                    handleAuthFailure();
                    toast.error(
                        "Session expired. Please login again."
                    );

                    return null;
                }

                // Not enough credits
                if (status === 403) {
                    const serverCredit =
                        error.response?.data?.creditBalance;

                    if (
                        typeof serverCredit === "number"
                    ) {
                        setCredit(serverCredit);
                    }

                    toast.error(
                        error.response?.data?.message ||
                        "You don't have enough credits."
                    );

                    if (
                        typeof serverCredit === "number" &&
                        serverCredit <= 0
                    ) {
                        navigate("/buy-credit");
                    }

                    return null;
                }

                // Validation error
                if (status === 400) {
                    toast.error(
                        error.response?.data?.message ||
                        "Invalid image generation request."
                    );

                    return null;
                }

                // Server / third-party API error
                if (status >= 500) {
                    toast.error(
                        "Image service is temporarily unavailable. Please try again."
                    );

                    return null;
                }

                // Network / timeout / unknown error
                if (error.code === "ECONNABORTED") {
                    toast.error(
                        "Image generation timed out. Please try again."
                    );

                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to generate image."
                );

                return null;
            } finally {
                setIsGenerating(false);
            }
        },
        [
            backendUrl,
            token,
            isGenerating,
            navigate,
            loadCreditsData,
            handleAuthFailure,
        ]
    );

    // --------------------------------------------------
    // Edit Image — powers three UI flows with one call:
    //   - Image-to-Image: { prompt, file }
    //   - Edit:           { prompt, sourceImageUrl }
    //   - Regenerate:     { prompt: samePromptAsBefore, sourceImageUrl }
    // Returns { resultImage, imageUrl } or null
    // --------------------------------------------------
    const editImage = useCallback(
        async ({ prompt, file, sourceImageUrl, mode, characterId }) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            const cleanPrompt = prompt?.trim();

            if (!cleanPrompt) {
                toast.error("Please enter a prompt.");
                return null;
            }

            if (!file && !sourceImageUrl) {
                toast.error("An image is required.");
                return null;
            }

            if (!backendUrl) {
                toast.error("Backend URL is not configured.");
                return null;
            }

            if (isGenerating) {
                return null;
            }

            setIsGenerating(true);

            try {
                const formData = new FormData();
                formData.append("prompt", cleanPrompt);

                if (file) {
                    formData.append("image", file);
                }

                if (sourceImageUrl) {
                    formData.append("sourceImageUrl", sourceImageUrl);
                }

                if (mode) {
                    formData.append("mode", mode);
                }

                if (characterId) {
                    formData.append("characterId", characterId);
                }

                const { data } = await axios.post(
                    `${backendUrl}/api/image/edit-image`,
                    formData,
                    {
                        headers: {
                            token,
                        },
                        timeout: 120000,
                    }
                );

                if (!data?.success) {
                    toast.error(
                        data?.message || "Image editing failed."
                    );

                    if (typeof data?.creditBalance === "number") {
                        setCredit(data.creditBalance);
                    }

                    if (
                        typeof data?.creditBalance === "number" &&
                        data.creditBalance <= 0
                    ) {
                        navigate("/buy-credit");
                    }

                    return null;
                }

                if (!data.resultImage) {
                    toast.error(
                        "Image was edited but no image data was returned."
                    );

                    return null;
                }

                await loadCreditsData();

                return {
                    resultImage: data.resultImage,
                    imageUrl: data.imageUrl || null,
                };
            } catch (error) {
                console.error(
                    "Edit Image Error:",
                    error.response?.data || error.message
                );

                const status = error.response?.status;

                if (status === 401) {
                    handleAuthFailure();
                    toast.error(
                        "Session expired. Please login again."
                    );

                    return null;
                }

                if (status === 403) {
                    const serverCredit =
                        error.response?.data?.creditBalance;

                    if (typeof serverCredit === "number") {
                        setCredit(serverCredit);
                    }

                    toast.error(
                        error.response?.data?.message ||
                        "You don't have enough credits."
                    );

                    if (
                        typeof serverCredit === "number" &&
                        serverCredit <= 0
                    ) {
                        navigate("/buy-credit");
                    }

                    return null;
                }

                if (status === 400) {
                    toast.error(
                        error.response?.data?.message ||
                        "Invalid image editing request."
                    );

                    return null;
                }

                if (status >= 500) {
                    toast.error(
                        "Image service is temporarily unavailable. Please try again."
                    );

                    return null;
                }

                if (error.code === "ECONNABORTED") {
                    toast.error(
                        "Image editing timed out. Please try again."
                    );

                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    "Failed to edit image."
                );

                return null;
            } finally {
                setIsGenerating(false);
            }
        },
        [
            backendUrl,
            token,
            isGenerating,
            navigate,
            loadCreditsData,
            handleAuthFailure,
        ]
    );

    const createCheckoutSession = useCallback(
        async (planId) => {
            if (!token) {
                setShowLogin(true);
                toast.error("Please login first.");
                return;
            }

            if (!backendUrl) {
                toast.error("Backend URL is not configured.");
                return;
            }

            try {
                const { data } = await axios.post(
                    `${backendUrl}/api/payment/create-checkout-session`,
                    { planId },
                    { headers: { token } }
                );

                if (!data.success) {
                    toast.error(data.message);
                    return;
                }

                window.location.href = data.url;
            } catch (error) {
                console.error(
                    "Stripe Checkout Error:",
                    error.response?.data || error.message
                );

                toast.error(
                    error.response?.data?.message || "Unable to start payment"
                );
            }
        },
        [backendUrl, token]
    );


    const checkTransactionStatus = useCallback(
        async (transactionId) => {
            if (!token || !backendUrl || !transactionId) {
                return null;
            }

            try {
                const { data } = await axios.get(
                    `${backendUrl}/api/payment/status/${transactionId}`,
                    { headers: { token } }
                );

                if (!data.success) {
                    return null;
                }

                return data;
            } catch (error) {
                console.error(
                    "Check Transaction Status Error:",
                    error.response?.data || error.message
                );
                return null;
            }
        },
        [backendUrl, token]
    );


    // --------------------------------------------------
    // Update Character Reference Image
    // Returns the updated character or null
    // --------------------------------------------------
    const updateCharacterReference = useCallback(
        async (characterId, file) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (!backendUrl || !characterId || !file) {
                toast.error("Please select a reference image.");
                return null;
            }

            // Validate reference image format
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp",
            ];

            if (!allowedTypes.includes(file.type)) {
                toast.error(
                    "Unsupported image format. Please use JPEG, PNG, or WebP."
                );
                return null;
            }

            // Validate reference image size (maximum 8MB)
            const maxFileSize = 8 * 1024 * 1024;

            if (file.size > maxFileSize) {
                toast.error(
                    "Image is too large. Please select an image smaller than 8MB."
                );
                return null;
            }

            if (file.size === 0) {
                toast.error("The selected image is empty. Please choose another image.");
                return null;
            }

            try {
                const formData = new FormData();
                formData.append("referenceImage", file);

                setCharacterReferenceUploadProgress(0);

                const { data } = await axios.patch(
                    `${backendUrl}/api/character/${characterId}/reference-image`,
                    formData,
                    {
                        headers: {
                            token,
                        },
                        timeout: 30000,
                        onUploadProgress: (progressEvent) => {
                            if (progressEvent.total) {
                                const progress = Math.round(
                                    (progressEvent.loaded * 100) / progressEvent.total
                                );

                                setCharacterReferenceUploadProgress(
                                    Math.min(progress, 100)
                                );
                            }
                        },
                    }
                );

                if (!data?.success) {
                    toast.error(
                        data?.message || "Unable to update reference image."
                    );
                    return null;
                }

                setCharacters((prev) =>
                    prev.map((character) =>
                        character._id === characterId
                            ? data.character
                            : character
                    )
                );

                toast.success("Reference image updated!");

                return data.character;
            } catch (error) {
                console.error(
                    "Update Character Reference Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to update reference image."
                );

                return null;
            } finally {
                setCharacterReferenceUploadProgress(0);
            }
        },
        [backendUrl, token, handleAuthFailure]
    );

    // --------------------------------------------------
    // Remove character reference image
    // --------------------------------------------------
    const removeCharacterReference = useCallback(
        async (characterId) => {
            if (!token || !backendUrl || !characterId) {
                return false;
            }

            try {
                const { data } = await axios.delete(
                    `${backendUrl}/api/character/${characterId}/reference-image`,
                    {
                        headers: {
                            token,
                        },
                    }
                );

                if (!data?.success || !data?.character) {
                    toast.error(
                        data?.message ||
                        "Unable to remove reference image."
                    );
                    return false;
                }

                setCharacters((prev) =>
                    prev.map((character) =>
                        character._id === characterId
                            ? data.character
                            : character
                    )
                );

                toast.success("Reference image removed!");

                return true;
            } catch (error) {
                console.error(
                    "Remove Character Reference Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return false;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to remove reference image."
                );

                return false;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );



    // --------------------------------------------------
    // Update character details
    // --------------------------------------------------
    const updateCharacter = useCallback(
        async (characterId, updates) => {
            if (!token) {
                toast.error("Please login first.");
                setShowLogin(true);
                return null;
            }

            if (!backendUrl || !characterId) {
                toast.error("Unable to update character.");
                return null;
            }

            try {
                const { data } = await axios.patch(
                    `${backendUrl}/api/character/${characterId}`,
                    {
                        name: updates.name,
                        description: updates.description,
                    },
                    {
                        headers: {
                            token,
                        },
                    }
                );

                if (!data?.success || !data?.character) {
                    toast.error(
                        data?.message || "Unable to update character."
                    );
                    return null;
                }

                setCharacters((prev) =>
                    prev.map((character) =>
                        character._id === characterId
                            ? data.character
                            : character
                    )
                );

                toast.success("Character updated successfully!");

                return data.character;
            } catch (error) {
                console.error(
                    "Update Character Error:",
                    error.response?.data || error.message
                );

                if (error.response?.status === 401) {
                    handleAuthFailure();
                    toast.error("Session expired. Please login again.");
                    return null;
                }

                toast.error(
                    error.response?.data?.message ||
                    "Failed to update character."
                );

                return null;
            }
        },
        [backendUrl, token, handleAuthFailure]
    );


    // --------------------------------------------------
    // Load account data whenever token changes
    // --------------------------------------------------
    useEffect(() => {
        loadCreditsData();
    }, [loadCreditsData]);

    // --------------------------------------------------
    // Context value
    // --------------------------------------------------
    const value = {
        // User
        user,
        setUser,

        // Login modal
        showLogin,
        setShowLogin,

        // Backend
        backendUrl,

        // Authentication
        token,
        setToken,

        // Credits
        credit,
        setCredit,

        // History
        history,
        isLoadingHistory,
        loadHistory,

        // Characters
        characters,
        isLoadingCharacters,
        characterReferenceUploadProgress,
        loadCharacters,
        createCharacter,
        updateCharacterReference,
        removeCharacterReference,
        updateCharacter,
        deleteCharacter,

        // Storyboards
        storyboards,
        isLoadingStoryboards,
        loadStoryboards,
        generateStoryboard,
        generateStoryboardSceneImage,
        updateStoryboardScene,
        reorderStoryboardScenes,
        deleteStoryboard,

        // API methods
        loadCreditsData,
        generateImage,
        editImage,

        // Actions
        logout,

        // Loading states
        isLoadingUser,
        isGenerating,


        createCheckoutSession,
        checkTransactionStatus,
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
};

export default AppContextProvider;