import express from "express";
import userAuth from "../middlewares/auth.js";
import { getUserHistory } from "../controllers/historyController.js";

const historyRouter = express.Router();

historyRouter.get("/", userAuth, getUserHistory);

export default historyRouter;