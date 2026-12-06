const express = require("express");
const User = require("../models/User");
const Policy = require("../models/Policy");
const router = express.Router();

// Search policies by email, first name, or full name. Exact email is preferred.
router.get("/policies/search", async (req, res, next) => {
  try {
    const username = String(req.query.username || "").trim();
    if (!username) return res.status(400).json({ success: false, message: "Query parameter 'username' is required." });

    const escaped = username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const users = await User.find({
      $or: [
        { email: username.toLowerCase() },
        { firstName: { $regex: `^${escaped}$`, $options: "i" } }
      ]
    }).lean();

    if (!users.length) return res.status(404).json({ success: false, message: "No user found for the supplied username." });
    const userIds = users.map(user => user._id);
    const policies = await Policy.find({ userId: { $in: userIds } })
      .populate("userId", "firstName email phoneNumber")
      .populate("agentId", "agentName")
      .populate("accountId", "accountName")
      .populate("lobId", "categoryName")
      .populate("carrierId", "companyName")
      .lean();

    return res.json({ success: true, count: policies.length, data: policies });
  } catch (error) { next(error); }
});

// One result per user, with policy count and policy details.
router.get("/policies/aggregated-by-user", async (_req, res, next) => {
  try {
    const data = await Policy.aggregate([
      { $group: {
        _id: "$userId",
        policyCount: { $sum: 1 },
        policies: { $push: {
          policyNumber: "$policyNumber",
          policyStartDate: "$policyStartDate",
          policyEndDate: "$policyEndDate",
          accountId: "$accountId", lobId: "$lobId", carrierId: "$carrierId"
        }}
      }},
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
      { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
      { $project: {
        _id: 0, userId: "$_id", firstName: "$user.firstName", email: "$user.email",
        policyCount: 1, policies: 1
      }},
      { $sort: { firstName: 1 } }
    ]);
    res.json({ success: true, count: data.length, data });
  } catch (error) { next(error); }
});
module.exports = router;
