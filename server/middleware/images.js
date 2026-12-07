import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import multer from "multer";

const pngHeader = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const jpegHeader = Buffer.from([255, 216, 255]);

const receiveImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 12 },
}).single("picture");

export function uploadImage(req, res, next) {
  receiveImage(req, res, (error) => {
    if (error) return next(error);
    if (req.file) {
      const { mimetype, buffer } = req.file;
      if (mimetype === "image/png" && buffer.subarray(0, 8).equals(pngHeader)) {
        req.file.extension = "png";
      } else if (mimetype === "image/jpeg" && buffer.subarray(0, 3).equals(jpegHeader)) {
        req.file.extension = "jpeg";
      } else {
        return res.status(400).json({ message: "Choose a JPEG or PNG image." });
      }
    }
    next();
  });
}

export async function saveImage(req) {
  if (!req.file) return "";
  const directory = req.app.locals.assetDirectory;
  const relativeName = `uploads/${randomUUID()}.${req.file.extension}`;
  await mkdir(path.join(directory, "uploads"), { recursive: true });
  await writeFile(path.join(directory, relativeName), req.file.buffer, { flag: "wx" });
  return relativeName;
}

export async function discardImage(req, relativeName) {
  if (relativeName) {
    await rm(path.join(req.app.locals.assetDirectory, relativeName), { force: true })
      .catch(() => console.error("Could not remove an unused upload."));
  }
}
