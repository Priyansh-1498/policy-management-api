const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  policyNumber: { type: String, required: true, trim: true, unique: true },
  policyStartDate: Date,
  policyEndDate: Date,
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "Agent" },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  accountId: { type: mongoose.Schema.Types.ObjectId, ref: "UserAccount" },
  lobId: { type: mongoose.Schema.Types.ObjectId, ref: "Lob" },
  carrierId: { type: mongoose.Schema.Types.ObjectId, ref: "Carrier" }
}, { timestamps: true });
schema.index({ userId: 1 });
module.exports = mongoose.model("Policy", schema);
