import express from "express";
import userAuth from "../middlewares/auth.js";
import {
    generateStoryboard,
    generateStoryboardSceneImageController,
    updateStoryboardScene,
    reorderStoryboardScenes,
    getUserStoryboards,
    getStoryboardById,
    deleteStoryboard,
} from "../controllers/storyboardController.js";

const storyboardRouter = express.Router();

storyboardRouter.use(userAuth);

storyboardRouter.post("/generate", generateStoryboard);

storyboardRouter.post(
    "/:id/scenes/:sceneId/generate-image",
    generateStoryboardSceneImageController
);

storyboardRouter.get("/", getUserStoryboards);

storyboardRouter.get("/:id", getStoryboardById);

storyboardRouter.delete("/:id", deleteStoryboard);

// Keep this route before the generic scene-update route.
storyboardRouter.patch(
    "/:id/scenes/reorder",
    reorderStoryboardScenes
);

storyboardRouter.patch(
    "/:id/scenes/:sceneId",
    updateStoryboardScene
);

export default storyboardRouter;

