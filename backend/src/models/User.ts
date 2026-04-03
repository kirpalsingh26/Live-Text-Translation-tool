import { Schema, model } from "mongoose";

interface UserDocument {
  email: string;
  passwordHash: string;
}

const userSchema = new Schema<UserDocument>(
  {
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true }
  },
  { timestamps: true }
);

export const UserModel = model<UserDocument>("User", userSchema);
