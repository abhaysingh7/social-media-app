import Post from "../models/Post.js";
import User from "../models/User.js";
import { discardImage, saveImage } from "../middleware/images.js";

const newestFirst = { createdAt: -1, _id: -1 };

export const createPost = async (req, res, next) => {
  const { id: userId } = req.user;
  const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
  if ((!description && !req.file) || description.length > 1000) {
    return res.status(400).json({ message: "Add a photo or a message of up to 1,000 characters." });
  }

  let picturePath;
  let post;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: "This account is unavailable." });

    picturePath = await saveImage(req);
    post = await Post.create({
      userId,
      firstName: user.firstName,
      lastName: user.lastName,
      location: user.location,
      description,
      userPicturePath: user.picturePath,
      picturePath,
    });
  } catch (error) {
    await discardImage(req, picturePath);
    return next(error);
  }

  try {
    if (req.query.response === "post") return res.status(201).json(post);
    res.status(201).json(await Post.find().sort(newestFirst));
  } catch (error) {
    next(error);
  }
};

export const getFeedPosts = async (req, res, next) => {
  try {
    res.json(await Post.find().sort(newestFirst));
  } catch (error) {
    next(error);
  }
};

export const getUserPosts = async (req, res, next) => {
  try {
    res.json(await Post.find({ userId: req.params.userId }).sort(newestFirst));
  } catch (error) {
    next(error);
  }
};

export const likePost = async (req, res, next) => {
  const { id } = req.params;
  const { liked } = req.body;
  const userId = req.user.id;
  if (liked !== undefined && typeof liked !== "boolean") {
    return res.status(400).json({ message: "Like status must be true or false." });
  }

  try {
    let active = liked;
    if (active === undefined) {
      const post = await Post.findById(id).select("likes");
      if (!post) return res.status(404).json({ message: "Post not found." });
      active = !post.likes?.get(userId);
    }

    const key = `likes.${userId}`;
    const update = active ? { $set: { [key]: true } } : { $unset: { [key]: "" } };
    const post = await Post.findByIdAndUpdate(id, update, { new: true });
    if (!post) return res.status(404).json({ message: "Post not found." });
    res.json(post);
  } catch (error) {
    next(error);
  }
};
