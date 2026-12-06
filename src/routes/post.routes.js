
const express = require("express");
const router = express.Router();

const ScheduledPost = require("../models/ScheduledPost");

router.post("/posts/schedule", async (req, res, next) => {
    try {
        const { message, day, time } = req.body;

        // Basic validation
        if (!message || !day || !time) {
            return res.status(400).json({
                success: false,
                message: "Message, day and time are required"
            });
        }

        // Validate date and time formats
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) ||
            !/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({
                success: false,
                message: "Use day YYYY-MM-DD and time HH:mm"
            });
        }

        // Interpret input in Indian Standard Time
        const scheduledAt = new Date(
            `${day}T${time}:00+05:30`
        );

        if (
            Number.isNaN(scheduledAt.getTime()) ||
            scheduledAt.toISOString().slice(0, 10) !==
                new Date(`${day}T00:00:00Z`).toISOString().slice(0, 10)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid date or time"
            });
        }

        if (scheduledAt <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Scheduled time must be in the future"
            });
        }

        // Save scheduled job in MongoDB
        const scheduledPost = await ScheduledPost.create({
            message,
            scheduledAt
        });

        return res.status(201).json({
            success: true,
            message: "Post scheduled successfully",
            data: scheduledPost
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;
