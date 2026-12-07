import jwt from "jsonwebtoken";
import User from "../Models/User.js";

const readCookie = (cookieHeader, name) => {
  for (const part of (cookieHeader || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === name) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
};

const protect = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    console.error("JWT_SECRET is missing or too short");
    return res.status(500).json({ message: "Authentication is not configured" });
  }

  try {
    const cookieToken = readCookie(req.headers.cookie, "resumify_session");
    const bearerToken = authorization?.startsWith("Bearer ") ? authorization.slice(7).trim() : null;
    const tokens = [...new Set([cookieToken, bearerToken].filter(Boolean))];
    if (tokens.length === 0) {
      return res.status(401).json({ message: "Authentication token is required" });
    }

    for (const token of tokens) {
      try {
        const decoded = jwt.verify(token, secret);
        if (!decoded?.userId) continue;

        const user = await User.findById(decoded.userId).select("+authVersion");
        if (!user || (decoded.authVersion ?? 0) !== (user.authVersion ?? 0)) continue;

        req.userId = decoded.userId;
        return next();
      } catch {
        // Try the other credential source when a stale cookie accompanies a valid fallback token.
      }
    }

    return res.status(401).json({ message: "Invalid or expired authentication token" });
  } catch (error) {
    console.error("Authentication lookup failed:", error.message);
    return res.status(500).json({ message: "Authentication check failed" });
  }
};

export default protect;
