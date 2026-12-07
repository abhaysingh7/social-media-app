import mongoose from "mongoose";

const friendshipSchema = new mongoose.Schema({
  _id: String,
  members: { type: [String], index: true },
  active: { type: Boolean, required: true },
});

const Friendship = mongoose.model("Friendship", friendshipSchema);

export async function friendIdsFor(user) {
  const userId = String(user._id);
  const ids = new Set(user.friends.map(String));
  const links = await Friendship.find({ members: userId }).lean();

  // A saved pair takes precedence over the original per-user friend array.
  for (const { members, active } of links) {
    const friendId = members.find((member) => member !== userId);
    if (active) ids.add(friendId);
    else ids.delete(friendId);
  }
  ids.delete(userId);
  return [...ids];
}

export default Friendship;
