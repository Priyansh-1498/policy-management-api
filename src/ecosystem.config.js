
module.exports = {
    apps: [
        {
            name: "policy-management-api",
            script: "./src/server.js",

            autorestart: true,
            restart_delay: 3000,

            max_restarts: 10,
            min_uptime: "10s"
        }
    ]
};

// npx pm2 start ecosystem.config.js

// # Check application status
// npx pm2 status

// # View logs
// npx pm2 logs

// # Restart manually
// npx pm2 restart policy-management-api

// # Stop application
// npx pm2 stop policy-management-api