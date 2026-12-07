import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export function verifyToken(req, res, next) {
  const token = req.header("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({ message: "Sign in to continue." });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!mongoose.isObjectIdOrHexString(verified.id)) throw new Error("Invalid session");
    req.user = verified;
  } catch {
    return res.status(401).json({ message: "Your session is invalid or has expired. Sign in again." });
  }
  next();
}
