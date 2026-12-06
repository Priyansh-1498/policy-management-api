const mongoose = require("mongoose");
module.exports = mongoose.model("User", new mongoose.Schema({
  firstName: { type: String, trim: true, required: true },
  dob: Date, address: String, phoneNumber: String, state: String, zipCode: String,
  email: { type: String, trim: true, lowercase: true },
  gender: String, userType: String
}, { timestamps: true, indexes: [{ fields: { email: 1 } }, { fields: { firstName: 1 } }] }));
