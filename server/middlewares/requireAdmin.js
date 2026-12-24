import UserModel from "../models/userModel.js";

const requireAdmin = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.userId).select("role");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (user.role !== "ADMIN") {
            return res.status(403).json({
                success: false,
                message: "Admin access required",
            });
        }

        next();
    } catch (error) {
        console.error("Admin Check Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export default requireAdmin;