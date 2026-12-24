import axios from "axios";

// --------------------------------------------------
// AI Provider Configuration
// --------------------------------------------------

const STORYBOARD_AI_PROVIDER = (
    process.env.STORYBOARD_AI_PROVIDER || "ollama"
).trim().toLowerCase();

const OLLAMA_URL =
    process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const OLLAMA_MODEL =
    process.env.STORYBOARD_AI_MODEL || "gemma:2b";

const GROQ_API_URL =
    "https://api.groq.com/openai/v1/chat/completions";

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const GROQ_MODEL =
    process.env.GROQ_MODEL || "openai/gpt-oss-120b";

const STORY_GENERATION_TIMEOUT = 180000;

const MIN_SCENES = 3;
const MAX_SCENES = 10;

// --------------------------------------------------
// Input Validation
// --------------------------------------------------

const validateStoryInput = ({
    title,
    storyIdea,
    genre,
    visualStyle,
    sceneCount,
}) => {
    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 150
    ) {
        throw new Error("Title must contain 1-150 characters.");
    }

    if (
        typeof storyIdea !== "string" ||
        !storyIdea.trim() ||
        storyIdea.trim().length > 5000
    ) {
        throw new Error("Story idea must contain 1-5000 characters.");
    }

    if (
        typeof genre !== "string" ||
        !genre.trim() ||
        genre.trim().length > 80
    ) {
        throw new Error("Genre must contain 1-80 characters.");
    }

    if (
        typeof visualStyle !== "string" ||
        !visualStyle.trim() ||
        visualStyle.trim().length > 200
    ) {
        throw new Error("Visual style must contain 1-200 characters.");
    }

    if (
        !Number.isInteger(sceneCount) ||
        sceneCount < MIN_SCENES ||
        sceneCount > MAX_SCENES
    ) {
        throw new Error(
            `Scene count must be between ${MIN_SCENES} and ${MAX_SCENES}.`
        );
    }
};

// --------------------------------------------------
// AI Request Helper
// Supports local Ollama and hosted Groq
// --------------------------------------------------

const requestAI = async (prompt) => {
    if (STORYBOARD_AI_PROVIDER === "ollama") {
        const response = await axios.post(
            `${OLLAMA_URL}/api/generate`,
            {
                model: OLLAMA_MODEL,
                prompt,
                stream: false,
                format: "json",
                options: {
                    temperature: 0.7,
                    num_predict: 4096,
                },
            },
            {
                timeout: STORY_GENERATION_TIMEOUT,
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );

        const rawResponse = response.data?.response;

        if (
            typeof rawResponse !== "string" ||
            !rawResponse.trim()
        ) {
            throw new Error("AI returned an empty response.");
        }

        try {
            return JSON.parse(rawResponse);
        } catch {
            throw new Error("AI returned invalid JSON.");
        }
    }

    if (STORYBOARD_AI_PROVIDER === "groq") {
        if (!GROQ_API_KEY) {
            const error = new Error(
                "Storyboard AI is not configured. Please contact the administrator."
            );
            error.statusCode = 503;
            throw error;
        }

        const response = await axios.post(
            GROQ_API_URL,
            {
                model: GROQ_MODEL,
                messages: [
                    {
                        role: "user",
                        content: prompt,
                    },
                ],
                temperature: 0.7,
                max_completion_tokens: 8192,
                response_format: {
                    type: "json_object",
                },
                reasoning_format: "hidden",
            },
            {
                timeout: STORY_GENERATION_TIMEOUT,
                headers: {
                    Authorization: `Bearer ${GROQ_API_KEY}`,
                    "Content-Type": "application/json",
                },
            }
        );

        const rawResponse =
            response.data?.choices?.[0]?.message?.content;

        if (
            typeof rawResponse !== "string" ||
            !rawResponse.trim()
        ) {
            throw new Error("AI returned an empty response.");
        }

        try {
            return JSON.parse(rawResponse);
        } catch {
            throw new Error("AI returned invalid JSON.");
        }
    }

    const error = new Error(
        "Invalid STORYBOARD_AI_PROVIDER configuration."
    );
    error.statusCode = 503;
    throw error;
};

// --------------------------------------------------
// Validate Generated Scenes
// --------------------------------------------------

const validateGeneratedScenes = (scenes, expectedCount) => {
    if (!Array.isArray(scenes) || scenes.length !== expectedCount) {
        throw new Error("AI returned an invalid number of scenes.");
    }

    return scenes.map((scene, index) => {
        if (!scene || typeof scene !== "object") {
            throw new Error(`Scene ${index + 1} is invalid.`);
        }

        const title = String(scene.title || "").trim();
        const description = String(scene.description || "").trim();
        const dialogue = String(scene.dialogue || "").trim();
        const imagePrompt = String(scene.imagePrompt || "").trim();

        if (!title || title.length > 150) {
            throw new Error(`Scene ${index + 1} has an invalid title.`);
        }

        if (!description || description.length > 3000) {
            throw new Error(
                `Scene ${index + 1} has an invalid description.`
            );
        }

        if (dialogue.length > 2000) {
            throw new Error(
                `Scene ${index + 1} dialogue is too long.`
            );
        }

        if (!imagePrompt || imagePrompt.length > 3000) {
            throw new Error(
                `Scene ${index + 1} has an invalid image prompt.`
            );
        }

        return {
            sceneNumber: index + 1,
            title,
            description,
            dialogue,
            imagePrompt,
        };
    });
};

// --------------------------------------------------
// Generate Missing Dialogue
// --------------------------------------------------

const generateMissingDialogues = async (scenes) => {
    const scenesWithoutDialogue = scenes.filter(
        (scene) => !scene.dialogue
    );

    if (scenesWithoutDialogue.length === 0) {
        return scenes;
    }

    console.log(
        `Generating missing dialogue for ${scenesWithoutDialogue.length} scene(s)...`
    );

    const sceneDetails = scenesWithoutDialogue.map((scene) => ({
        sceneNumber: scene.sceneNumber,
        title: scene.title,
        description: scene.description,
    }));

    const prompt = `
You are a professional screenplay writer.

Write natural, engaging character dialogue for the following story scenes.

SCENES:
${JSON.stringify(sceneDetails, null, 2)}

STRICT REQUIREMENTS:

1. Every scene MUST have dialogue.
2. Write 2 to 4 lines of dialogue per scene.
3. Each line must begin with the character's name.
4. Dialogue must match the scene description and story context.
5. Use natural conversations, emotions and meaningful character interactions.
6. Do not write "No dialogue generated".
7. Do not return empty strings.
8. Do not invent unrelated characters.
9. Keep each scene's dialogue under 2000 characters.
10. Return dialogue for every supplied scene.
11. Return only valid JSON.

REQUIRED JSON FORMAT:

{
    "dialogues": [
        {
            "sceneNumber": 1,
            "dialogue": "EIRA: Who is there?\\nUNKNOWN VOICE: You should not have come here."
        }
    ]
}
`;

    const result = await requestAI(prompt);

    if (!Array.isArray(result.dialogues)) {
        throw new Error(
            "AI could not generate the missing scene dialogue."
        );
    }

    const dialogueMap = new Map();

    result.dialogues.forEach((item) => {
        if (
            item &&
            Number.isInteger(item.sceneNumber) &&
            typeof item.dialogue === "string"
        ) {
            dialogueMap.set(
                item.sceneNumber,
                item.dialogue.trim()
            );
        }
    });

    return scenes.map((scene) => {
        if (scene.dialogue) {
            return scene;
        }

        const dialogue = dialogueMap.get(scene.sceneNumber) || "";

        if (!dialogue || dialogue.length > 2000) {
            throw new Error(
                `AI failed to generate dialogue for scene ${scene.sceneNumber}. Please try again.`
            );
        }

        return {
            ...scene,
            dialogue,
        };
    });
};

// --------------------------------------------------
// Generate Storyboard
// --------------------------------------------------

export const generateStoryboardWithAI = async ({
    title,
    storyIdea,
    genre = "Fantasy",
    visualStyle = "Cinematic digital illustration",
    sceneCount = 5,
}) => {
    validateStoryInput({
        title,
        storyIdea,
        genre,
        visualStyle,
        sceneCount,
    });

    const prompt = `
You are a professional novelist, screenwriter, comic-book writer and visual storyboard artist.

Create a complete, coherent and engaging original story.

STORY TITLE:
${title.trim()}

STORY IDEA:
${storyIdea.trim()}

GENRE:
${genre.trim()}

VISUAL STYLE:
${visualStyle.trim()}

REQUIRED SCENE COUNT:
Exactly ${sceneCount} scenes.

STORY REQUIREMENTS:

1. Create a compelling beginning, middle and satisfying ending.
2. Maintain consistent character names, identities and personalities.
3. Give every scene a meaningful and unique title.
4. Every scene must have a detailed visual description.
5. EVERY SCENE MUST CONTAIN ACTUAL CHARACTER DIALOGUE.
6. Write 2 to 4 dialogue lines for EACH scene.
7. Each dialogue line must begin with the speaker's name.
8. Dialogue must move the story forward or reveal character emotions.
9. Never leave dialogue empty.
10. Never write "No dialogue generated".
11. Give every scene a separate detailed image-generation prompt.
12. Include camera framing, environment, lighting and mood in image prompts.
13. Make scenes visually distinct.
14. Ensure the final scene resolves the main conflict.
15. Keep dialogue under 2000 characters per scene.
16. Do not include markdown or explanatory text outside JSON.

IMPORTANT:
A scene without dialogue is an incomplete scene.
Do not omit dialogue even when a scene mainly describes action.

RETURN ONLY VALID JSON USING THIS STRUCTURE:

{
    "synopsis": "A concise story synopsis",
    "scenes": [
        {
            "title": "Scene title",
            "description": "Detailed scene description",
            "dialogue": "CHARACTER: First line.\\nOTHER CHARACTER: Second line.",
            "imagePrompt": "Detailed image-generation prompt"
        }
    ]
}
`;

    try {
        const generatedStory = await requestAI(prompt);

        const synopsis = String(
            generatedStory.synopsis || ""
        ).trim();

        if (!synopsis || synopsis.length > 5000) {
            throw new Error("AI returned an invalid story synopsis.");
        }

        let scenes = validateGeneratedScenes(
            generatedStory.scenes,
            sceneCount
        );

        // Ask the configured AI provider again if dialogue is missing.
        scenes = await generateMissingDialogues(scenes);

        // Final validation: no scene can have empty dialogue.
        scenes.forEach((scene, index) => {
            if (!scene.dialogue || !scene.dialogue.trim()) {
                throw new Error(
                    `Scene ${index + 1} has no dialogue.`
                );
            }
        });

        return {
            synopsis,
            scenes,
        };

    } catch (error) {
        console.error(
            "Storyboard AI generation error:",
            error.response?.status || error.code || error.message
        );

        if (error.statusCode) {
            throw error;
        }

        if (
            error.code === "ECONNREFUSED" &&
            STORYBOARD_AI_PROVIDER === "ollama"
        ) {
            const serviceError = new Error(
                "Local AI service is unavailable. Please start Ollama."
            );

            serviceError.statusCode = 503;
            throw serviceError;
        }

        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT"
        ) {
            const serviceError = new Error(
                "Story generation timed out. Please try again."
            );

            serviceError.statusCode = 504;
            throw serviceError;
        }

        if (error.response?.status === 429) {
            const serviceError = new Error(
                "Storyboard AI rate limit reached. Please wait and try again."
            );

            serviceError.statusCode = 429;
            throw serviceError;
        }

        if (
            error.response?.status === 401 ||
            error.response?.status === 403
        ) {
            const serviceError = new Error(
                "Storyboard AI authentication failed. Please check the server configuration."
            );

            serviceError.statusCode = 503;
            throw serviceError;
        }

        const serviceError = new Error(
            error.message || "Unable to generate the story. Please try again."
        );

        serviceError.statusCode = 502;
        throw serviceError;
    }
};
