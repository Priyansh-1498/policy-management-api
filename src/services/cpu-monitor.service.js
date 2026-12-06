
const pidusage = require("pidusage");

const CPU_THRESHOLD = 70;
const CHECK_INTERVAL = 5000; // 5 seconds
const REQUIRED_CONSECUTIVE_CHECKS = 2;

let consecutiveHighReadings = 0;
let monitoringInterval;

function startCpuMonitoring() {
    console.log("CPU monitoring started...");

    monitoringInterval = setInterval(async () => {
        try {
            const stats = await pidusage(process.pid);

            console.log(
                `CPU Usage: ${stats.cpu.toFixed(2)}%`
            );

            if (stats.cpu >= CPU_THRESHOLD) {
                consecutiveHighReadings++;

                console.log("High CPU usage detected!");
            } else {
                consecutiveHighReadings = 0;
            }

            if (
                consecutiveHighReadings >=
                REQUIRED_CONSECUTIVE_CHECKS
            ) {
                console.error(
                    "CPU threshold exceeded. Restarting server..."
                );

                clearInterval(monitoringInterval);

                // PM2 will restart this process.
                process.exit(1);
            }

        } catch (error) {
            console.error("CPU monitoring error:", error.message);
        }
    }, CHECK_INTERVAL);
}

module.exports = { startCpuMonitoring };
