
require("dotenv").config();

const app = require("./app");
const mongoose = require("mongoose");

const {
    startCpuMonitoring, 
} = require("./services/cpu-monitor.service");

const {
  startPostScheduler
} = require("./services/post-scheduler.service");

const PORT = process.env.PORT || 3000;

async function start() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);

            // Start CPU monitoring
            startCpuMonitoring();
            startPostScheduler();
        });

        

    } catch (error) {
        console.error("Server startup error:", error.message);
        process.exit(1);
    }
}

start();
