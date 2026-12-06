const mongoose = require("mongoose");
module.exports = mongoose.model("Carrier", new mongoose.Schema({
  companyName: { type: String, trim: true, required: true, unique: true }
}, { timestamps: true }));
