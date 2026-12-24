import HistoryModel from "../models/historyModel.js";

export const getUserHistory = async (req, res) => {
    try {
        const userId = req.userId;

        const history = await HistoryModel.find({ userId })
            .sort({ createdAt: -1 })
            .select("prompt imageUrl createdAt");

        return res.status(200).json({
            success: true,
            history,
        });
    } catch (error) {
        console.error("History Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch history",
        });
    }
};