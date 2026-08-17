import jwt from "jsonwebtoken";

const COOKIE_NAME = "owner_token";

export function signOwnerToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "12h" });
}

export function setOwnerCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 12 * 60 * 60 * 1000,
  });
}

export function clearOwnerCookie(res) {
  res.clearCookie(COOKIE_NAME);
}

// Protects Owner Panel routes. Accepts the token either from the httpOnly
// cookie (used by the browser app) or an Authorization: Bearer header
// (useful for scripts/tests).
export function requireOwnerAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;
  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.owner = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}
