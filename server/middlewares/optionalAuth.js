import jwt from "jsonwebtoken";

// Optional authentication for public routes
const optionalAuth = (req, res, next) => {
    const token = req.headers.token;

    if (!token || !process.env.JWT_SECRET) {
        return next();
    }

    try {
        const tokenDecode = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
            }
        );

        if (
            typeof tokenDecode?.id === "string" &&
            /^[a-fA-F0-9]{24}$/.test(tokenDecode.id)
        ) {
            req.userId = tokenDecode.id;
        }

    } catch (error) {
        // Invalid or expired token: continue as a guest.
    }

    return next();
};

export default optionalAuth;
