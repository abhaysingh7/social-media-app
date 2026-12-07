import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    lastName: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, trim: true, maxlength: 100, unique: true },
    password: { type: String, required: true, select: false },
    picturePath: { type: String, default: "" },
    friends: { type: [String], default: [] },
    location: { type: String, trim: true, maxlength: 100 },
    occupation: { type: String, trim: true, maxlength: 100 },
    viewedProfile: Number,
    impressions: Number,
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, user) => { delete user.password; },
    },
  }
);

export default mongoose.model("User", userSchema);
