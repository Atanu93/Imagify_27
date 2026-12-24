import jwt from "jsonwebtoken";

const userAuth = (req, res, next) => {
    try {
        if (!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }

        const token = req.headers.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please login again.",
            });
        }

        const tokenDecode = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
            }
        );

        if (
            typeof tokenDecode?.id !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(tokenDecode.id)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token. Please login again.",
            });
        }

        req.userId = tokenDecode.id;

        return next();

    } catch (error) {
        console.error("Auth Error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token. Please login again.",
        });
    }
};

export default userAuth;
