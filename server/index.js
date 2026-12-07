import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./app.js";

dotenv.config();
mongoose.set("strictQuery", false);

try {
  const { MONGO_URL, JWT_SECRET, PORT = 6001, HOST = "127.0.0.1" } = process.env;
  if (!MONGO_URL || !JWT_SECRET) {
    throw new Error("Set MONGO_URL and JWT_SECRET in server/.env before starting.");
  }

  await mongoose.connect(MONGO_URL, { serverSelectionTimeoutMS: 5000 });
  createApp().listen(Number(PORT), HOST, () => console.log(`Sociopedia API listening on http://${HOST}:${PORT}`));
} catch (error) {
  console.error("Could not start the API.", error.message);
  process.exitCode = 1;
}
