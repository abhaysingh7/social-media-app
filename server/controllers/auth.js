import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { friendIdsFor } from "../models/Friendship.js";
import { discardImage, saveImage } from "../middleware/images.js";

export const register = async (req, res, next) => {
  const { firstName, lastName, email, password, location, occupation } = req.body;
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim())) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Choose a password of at least 8 characters and at most 72 bytes." });
  }

  let picturePath;
  let user;
  try {
    user = new User({
      firstName,
      lastName,
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 10),
      location,
      occupation,
    });
    await user.validate();
    picturePath = await saveImage(req);
    user.picturePath = picturePath;
    await user.save();
  } catch (error) {
    await discardImage(req, picturePath);
    return next(error);
  }
  return res.status(201).json(user);
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Enter your email and password." });
    }

    const address = email.trim();
    const user = await User.findOne({ email: { $in: [address, address.toLowerCase()] } })
      .select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { ...user.toJSON(), friends: await friendIdsFor(user) } });
  } catch (error) {
    next(error);
  }
};
