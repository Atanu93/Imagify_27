import express from "express";
import { stripeWebhook } from "../controllers/stripeWebhookController.js";

const stripeWebhookRouter = express.Router();

stripeWebhookRouter.post("/", express.raw({ type: "application/json" }), stripeWebhook);

export default stripeWebhookRouter;