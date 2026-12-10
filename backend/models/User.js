import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
    {
        name:{
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80,
        },
        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        role: {
         type: String,
         required: true,
         enum: ["farmer", "worker", "buyer"],
        },
        passwordHash: {
         type: String,
         required: true,
         select: false,
        },
    },
    {timestamps: true}
);
export const User = mongoose.models.User || mongoose.model("User", userSchema);
