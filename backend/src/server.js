import express from "express";
import "express-async-errors";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import multer from "multer";

import authRoutes from "./routes/auth.js";
import updatesRoutes from "./routes/updates.js";
import applicationsRoutes from "./routes/applications.js";

import tracksRoutes from "./routes/tracks.js";
import coursesRoutes from "./routes/courses.js";
import contactRoutes from "./routes/contact.js";

dotenv.config();

const app = express();

// Needed when deployed behind Render/Vercel's proxy, so the limiter sees
// each visitor's real IP instead of the proxy's IP
app.set("trust proxy", 1);

app.use(helmet());
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/updates", updatesRoutes);
app.use("/api/applications", applicationsRoutes);

app.use("/api/tracks", tracksRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/contact", contactRoutes);

// Error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "Each image must be smaller than 5 MB.",
      LIMIT_FILE_COUNT: "You can upload a maximum of 10 images.",
      LIMIT_UNEXPECTED_FILE: "Unexpected file field in the upload.",
    };
    return res.status(400).json({ error: messages[err.code] || "Upload failed." });
  }

  if (err.isUploadError) {
    return res.status(400).json({ error: err.message });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request." });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request is too large." });
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
