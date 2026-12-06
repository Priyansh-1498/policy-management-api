const express = require("express");
const fs = require("fs/promises");
const { Worker } = require("worker_threads");
const upload = require("../middleware/upload.middleware");
const router = express.Router();

router.post("/upload", upload.single("file"), async (req, res, next) => {
  if (!req.file) return res.status(400).json({ success: false, message: "Upload a file using form field 'file'." });
  const worker = new Worker(require.resolve("../workers/import.worker.js"), {
    workerData: {
      filePath: req.file.path,
      mongoUri: process.env.MONGODB_URI
    }
  });

  let responded = false;
  const cleanup = async () => fs.unlink(req.file.path).catch(() => {});
  worker.once("message", async (result) => {
    responded = true;
    await cleanup();
    if (!result.success) return res.status(422).json(result);
    return res.status(200).json(result);
  });
  worker.once("error", async (error) => {
    await cleanup();
    if (!responded) next(error);
  });
  worker.once("exit", async (code) => {
    await cleanup();
    if (code !== 0 && !responded) next(new Error(`Import worker stopped with exit code ${code}`));
  });
});
module.exports = router;
