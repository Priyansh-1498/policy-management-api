
const mongoose = require("mongoose");

const scheduledPostSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true
    },

    scheduledAt: {
        type: Date,
        required: true,
        index: true
    },

    status: {
        type: String,
        enum: ["pending", "processing", "completed", "failed"],
        default: "pending"
    },

    error: String
}, { timestamps: true });

module.exports = mongoose.model(
    "ScheduledPost",
    scheduledPostSchema
);
