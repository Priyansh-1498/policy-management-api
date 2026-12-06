const mongoose = require("mongoose");
module.exports = mongoose.model("UserAccount", new mongoose.Schema({
  accountName: { type: String, trim: true, required: true, unique: true }
}, { timestamps: true }));
