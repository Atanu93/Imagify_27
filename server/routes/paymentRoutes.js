import express from "express";
import userAuth from "../middlewares/auth.js";
import { createCheckoutSession, getTransactionStatus } from "../controllers/paymentController.js";

const paymentRouter = express.Router();

paymentRouter.post("/create-checkout-session", userAuth, createCheckoutSession);
paymentRouter.get("/status/:transactionId", userAuth, getTransactionStatus);

export default paymentRouter;