
const cron = require("node-cron");

const ScheduledPost = require("../models/ScheduledPost");
const Post = require("../models/Post");

function startPostScheduler() {

    console.log("Post scheduler started...");

    // Execute every second
    cron.schedule("* * * * * *", async () => {

        try {
            // Find a pending job whose scheduled time has arrived
            const job = await ScheduledPost.findOneAndUpdate(
                {
                    status: "pending",
                    scheduledAt: { $lte: new Date() }
                },
                {
                    $set: { status: "processing" }
                },
                {
                    new: true,
                    sort: { scheduledAt: 1 }
                }
            );

            if (!job) return;

            try {
                // Insert actual post into Posts collection
                await Post.create({
                    message: job.message,
                    scheduledAt: job.scheduledAt
                });

                // Mark job completed
                job.status = "completed";
                await job.save();

                console.log("Scheduled post inserted:", job.message);

            } catch (error) {
                job.status = "failed";
                job.error = error.message;
                await job.save();

                console.error("Post insertion failed:", error.message);
            }

        } catch (error) {
            console.error("Scheduler error:", error.message);
        }
    }, {
        timezone: "Asia/Kolkata"
    });
}

module.exports = { startPostScheduler };
