import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import multer from "multer";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import postRoutes from "./routes/posts.js";
import { register } from "./controllers/auth.js";
import { createPost } from "./controllers/posts.js";
import { verifyToken } from "./middleware/auth.js";
import { uploadImage } from "./middleware/images.js";

const defaultAssets = fileURLToPath(new URL("./public/assets/", import.meta.url));

export function createApp({ assetDirectory = defaultAssets } = {}) {
  const app = express();
  app.locals.assetDirectory = assetDirectory;

  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  if (process.env.NODE_ENV !== "test") app.use(morgan("common"));
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000" }));
  app.use(express.json());
  app.use("/assets", express.static(assetDirectory, { dotfiles: "deny", index: false }));

  app.post("/auth/register", uploadImage, register);
  app.post("/posts", verifyToken, uploadImage, createPost);
  app.use("/auth", authRoutes);
  app.use("/users", userRoutes);
  app.use("/posts", postRoutes);

  app.use((req, res) => res.status(404).json({ message: "Route not found." }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error instanceof multer.MulterError) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "Choose an image smaller than 5 MiB."
        : "Could not read the upload.";
      return res.status(400).json({ message });
    }
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account already uses this email." });
    }
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Check the input and try again." });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ message: "Could not read the request." });
    }
    console.error("Request failed:", error.name);
    return res.status(500).json({ message: "Something went wrong. Try again." });
  });

  return app;
}
