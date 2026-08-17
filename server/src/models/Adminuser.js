import mongoose from "mongoose";

const { Schema } = mongoose;

const AdminUserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password_hash: { type: String, required: true },
    display_name: { type: String, default: "" },
  },
  { timestamps: true },
);

export const AdminUser = mongoose.model("AdminUser", AdminUserSchema);
