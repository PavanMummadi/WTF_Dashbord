const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable is required in production");
  }
  console.warn("[WARN] JWT_SECRET not set — using an insecure dev-only fallback. Set JWT_SECRET before deploying.");
}
const SECRET = JWT_SECRET || "insecure-dev-secret-do-not-use-in-production";
const TOKEN_TTL = "7d";

function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, name: user.name }, SECRET, { expiresIn: TOKEN_TTL });
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const payload = jwt.verify(token, SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired session, please log in again" });
  }
}

function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtp(code) {
  return bcrypt.hashSync(code, 8);
}

function verifyOtpCode(code, hash) {
  return bcrypt.compareSync(code, hash);
}

module.exports = {
  hashPassword,
  verifyPassword,
  signToken,
  authMiddleware,
  verifyToken,
  generateOtp,
  hashOtp,
  verifyOtpCode,
};
