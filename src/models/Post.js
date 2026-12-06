
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
    message: {
        type: String,
        required: true,
        trim: true
    },

    scheduledAt: {
        type: Date,
        required: true
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Post", postSchema);
