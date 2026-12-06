const mongoose = require("mongoose");
module.exports = mongoose.model("Lob", new mongoose.Schema({
  categoryName: { type: String, trim: true, required: true, unique: true }
}, { timestamps: true }));
