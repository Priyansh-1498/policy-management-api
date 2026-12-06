const mongoose = require("mongoose");
module.exports = mongoose.model("Agent", new mongoose.Schema({
  agentName: { type: String, trim: true, required: true, unique: true }
}, { timestamps: true }));
