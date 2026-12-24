import UserModel from "../models/userModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// --------------------------------------------------
// Generate JWT
// --------------------------------------------------

const generateToken = (userId) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        { id: userId.toString() },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "7d",
        }
    );
};

// ==================================================
// REGISTER USER
// ==================================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const normalizedName =
            typeof name === "string" ? name.trim() : "";

        const normalizedEmail =
            typeof email === "string" ? email.trim().toLowerCase() : "";

        const passwordValue =
            typeof password === "string" ? password : "";

        if (!normalizedName || !normalizedEmail || !passwordValue) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required",
            });
        }

        if (passwordValue.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long",
            });
        }

        const existingUser = await UserModel.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(passwordValue, 10);

        const user = await UserModel.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
        });

        const token = generateToken(user._id);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Register Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// ==================================================
// LOGIN USER
// ==================================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail =
            typeof email === "string" ? email.trim().toLowerCase() : "";

        const passwordValue =
            typeof password === "string" ? password : "";

        if (!normalizedEmail || !passwordValue) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const user = await UserModel.findOne({
            email: normalizedEmail,
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isMatch = await bcrypt.compare(passwordValue, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = generateToken(user._id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// ==================================================
// GET USER CREDITS
// ==================================================

const userCredits = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await UserModel
            .findById(userId)
            .select("name role creditBalance");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            credits: user.creditBalance,
            user: {
                name: user.name,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("User Credits Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// --------------------------------------------------
// Exports
// --------------------------------------------------

export {
    registerUser,
    loginUser,
    userCredits,
};