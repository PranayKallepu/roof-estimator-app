import bcrypt from "bcryptjs";
import { AdminUser } from "../models/Adminuser.js";
import {
  signOwnerToken,
  setOwnerCookie,
  clearOwnerCookie,
} from "../middleware/auth.js";

// POST /api/auth/login
// Body: { username, password }
export async function login(req, res) {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "username and password are required." });
  }

  const user = await AdminUser.findOne({ username });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const token = signOwnerToken({
    sub: user._id.toString(),
    username: user.username,
  });
  setOwnerCookie(res, token);

  res.json({
    token, // also returned in body so non-browser clients (e.g. curl/Postman) can use Bearer auth
    user: { username: user.username, display_name: user.display_name },
  });
}

// POST /api/auth/logout
export async function logout(req, res) {
  clearOwnerCookie(res);
  res.json({ ok: true });
}

// GET /api/auth/me - lets the frontend check "am I still logged in?" on load
export async function me(req, res) {
  res.json({ owner: req.owner });
}
