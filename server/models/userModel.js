import mongoose, { Types } from "mongoose";


const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    creditBalance: {
        type: Number,
        default: 5
    },
    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER",
    },

})

const UserModel = mongoose.models.user || mongoose.model("User", userSchema);

export default UserModel;