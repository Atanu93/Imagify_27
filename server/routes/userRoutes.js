import express from "express";

import {
    registerUser,
    loginUser,
    userCredits,
} from "../controllers/userController.js";

import userAuth from "../middlewares/auth.js";

import {
    loginLimiter,
    registerLimiter,
} from "../middlewares/authLimiter.js";

const userRouter = express.Router();

// Public authentication routes with rate limiting
userRouter.post("/register", registerLimiter, registerUser);
userRouter.post("/login", loginLimiter, loginUser);

// Protected user route
userRouter.get("/credits", userAuth, userCredits);

export default userRouter;
