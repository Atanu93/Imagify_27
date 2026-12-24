import express from "express";
import cors from "cors";
import helmet from "helmet";
import "dotenv/config";
import connectDB from "./config/mongodb.js";
import dns from "dns";

import userRouter from "./routes/userRoutes.js";
import imageRouter from "./routes/imageRouter.js";
import paymentRouter from "./routes/paymentRoutes.js";
import stripeWebhookRouter from "./routes/stripeWebhookRoutes.js";
import historyRouter from "./routes/historyRoutes.js";
import blogRouter from "./routes/blogRoutes.js";
import characterRouter from "./routes/characterroutes.js";
import storyboardRouter from "./routes/storyboardRoutes.js";

const PORT = process.env.PORT || 8000;

const app = express();
// Trust Render's reverse proxy (one hop)
app.set("trust proxy", 1);

// DNS configuration
dns.setServers(["1.1.1.1", "8.8.8.8"]);

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = [
    "http://localhost:5173",
    "https://imagify-27.vercel.app",
    process.env.FRONTEND_URL,
].filter(Boolean);


app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests without an Origin header (e.g. server-to-server)
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "token"],
    })
);

// Stripe webhook MUST come before express.json()
// Stripe requires the original raw request body for signature verification.
app.use("/api/payment/stripe-webhook", stripeWebhookRouter);

// Limit JSON request body size
app.use(express.json({ limit: "1mb" }));

// Connect database
await connectDB();

// API routes
app.use("/api/user", userRouter);
app.use("/api/image", imageRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/history", historyRouter);
app.use("/api/blog", blogRouter);
app.use("/api/character", characterRouter);
app.use("/api/storyboard", storyboardRouter);

// Health check
app.get("/", (req, res) => {
    res.send("API working");
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

