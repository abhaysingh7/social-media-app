import Friendship, { friendIdsFor } from "../models/Friendship.js";
import User from "../models/User.js";

const profileFields = "firstName lastName occupation location picturePath";

async function listedFriends(user) {
  const ids = await friendIdsFor(user);
  return User.find({ _id: { $in: ids } }).select(profileFields).sort({ firstName: 1, lastName: 1 });
}

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(`${profileFields} friends`);
    if (!user) return res.status(404).json({ message: "Profile not found." });
    res.json({ ...user.toJSON(), friends: await friendIdsFor(user) });
  } catch (error) {
    next(error);
  }
};

export const getUserFriends = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("friends");
    if (!user) return res.status(404).json({ message: "Profile not found." });
    res.json(await listedFriends(user));
  } catch (error) {
    next(error);
  }
};

export const addRemoveFriend = async (req, res, next) => {
  const { id, friendId } = req.params;
  const { connected } = req.body;

  if (id !== req.user.id) return res.status(403).json({ message: "You can edit only your own friendships." });
  if (id === friendId.toLowerCase()) return res.status(400).json({ message: "Choose another account." });
  if (connected !== undefined && typeof connected !== "boolean") {
    return res.status(400).json({ message: "Friend status must be true or false." });
  }

  try {
    const [user, friend] = await Promise.all([
      User.findById(id).select("friends"),
      User.findById(friendId).select("_id"),
    ]);
    if (!user || !friend) return res.status(404).json({ message: "Profile not found." });

    const members = [user.id, friend.id].sort();
    const active = connected ?? !(await friendIdsFor(user)).includes(friend.id);
    await Friendship.updateOne(
      { _id: members.join(":") },
      { $set: { active }, $setOnInsert: { members } },
      { upsert: true }
    );
    res.json(await listedFriends(user));
  } catch (error) {
    next(error);
  }
};
