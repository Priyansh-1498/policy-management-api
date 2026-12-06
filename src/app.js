const express = require("express");
const uploadRoutes = require("./routes/upload.routes");
const policyRoutes = require("./routes/policy.routes");
const { notFound, errorHandler } = require("./middleware/error.middleware");
const postRoutes = require("./routes/post.routes");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api", uploadRoutes);
app.use("/api", policyRoutes);
app.use(notFound);
app.use(errorHandler);
app.use("/api", postRoutes);
module.exports = app;
