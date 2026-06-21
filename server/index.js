require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const http = require("http");
const { Server } = require("socket.io");
const { load, save } = require("./db");
const { parseCsv } = require("./parseCsv");
const { CATEGORY_COLORS } = require("./categorize");
const {
  hashPassword,
  verifyPassword,
  signToken,
  authMiddleware,
  verifyToken,
  generateOtp,
  hashOtp,
  verifyOtpCode,
} = require("./auth");
const { sendOtpEmail } = require("./mailer");

const OTP_TTL_MS = 10 * 60 * 1000;

const ALLOWED_ORIGINS = process.env.CLIENT_ORIGIN
  ? process.env.CLIENT_ORIGIN.split(",").map((o) => o.trim())
  : ["http://localhost:5173"];

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: ALLOWED_ORIGINS } });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

app.use(helmet());
app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Please try again later." },
});

const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many code attempts. Please wait before trying again." },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);
app.use("/api/auth/forgot-password", authLimiter);
app.use("/api/auth/verify-otp", otpLimiter);
app.use("/api/auth/resend-otp", otpLimiter);
app.use("/api/auth/reset-password", otpLimiter);

io.on("connection", (socket) => {
  const token = socket.handshake.auth?.token;
  try {
    const payload = verifyToken(token);
    socket.join(`user:${payload.id}`);
  } catch (err) {
    socket.disconnect();
  }
});

function emitToUser(userId, event, payload) {
  io.to(`user:${userId}`).emit(event, payload);
}

function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

function monthLabel(month) {
  const [y, m] = month.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

function prevMonthKey(month) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function summarize(transactions) {
  const income = transactions.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
  return { income, expenses, savings: income - expenses };
}

function pctDelta(cur, prev) {
  if (prev === 0) return cur === 0 ? 0 : 100;
  return ((cur - prev) / prev) * 100;
}

function fmtDelta(pct) {
  const sign = pct >= 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

function categoryBreakdown(transactions) {
  const expenseTx = transactions.filter((t) => t.amount < 0);
  const total = expenseTx.reduce((s, t) => s + Math.abs(t.amount), 0);
  const byCategory = {};
  for (const t of expenseTx) {
    byCategory[t.category] = (byCategory[t.category] || 0) + Math.abs(t.amount);
  }
  return Object.entries(byCategory)
    .map(([name, value]) => ({
      name,
      value: Math.round(value * 100) / 100,
      percent: total ? Math.round((value / total) * 1000) / 10 : 0,
      color: CATEGORY_COLORS[name] || "#cbd5e1",
    }))
    .sort((a, b) => b.value - a.value);
}

// ---------- Auth routes ----------

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  if (data.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const code = generateOtp();
  const user = {
    id: data.nextUserId++,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    emailVerified: false,
    otp: { codeHash: hashOtp(code), purpose: "verify", expiresAt: Date.now() + OTP_TTL_MS },
    createdAt: new Date().toISOString(),
  };
  data.users.push(user);
  save(data);

  const { delivered } = await sendOtpEmail(user.email, code, "verify");
  res.json({
    email: user.email,
    message: "We sent a verification code to your email.",
    devCode: delivered ? undefined : code,
  });
});

app.post("/api/auth/verify-otp", (req, res) => {
  const { email, code } = req.body || {};
  if (!email || !code) {
    return res.status(400).json({ error: "Email and code are required" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user || !user.otp || user.otp.purpose !== "verify") {
    return res.status(400).json({ error: "No pending verification for this email" });
  }
  if (Date.now() > user.otp.expiresAt) {
    return res.status(400).json({ error: "Code expired, please request a new one" });
  }
  if (!verifyOtpCode(code, user.otp.codeHash)) {
    return res.status(400).json({ error: "Invalid code" });
  }

  user.emailVerified = true;
  delete user.otp;
  save(data);

  const token = signToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.post("/api/auth/resend-otp", async (req, res) => {
  const { email, purpose } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user) {
    return res.status(404).json({ error: "No account found with this email" });
  }
  const otpPurpose = purpose === "reset" ? "reset" : "verify";
  if (otpPurpose === "verify" && user.emailVerified) {
    return res.status(400).json({ error: "This email is already verified" });
  }

  const code = generateOtp();
  user.otp = { codeHash: hashOtp(code), purpose: otpPurpose, expiresAt: Date.now() + OTP_TTL_MS };
  save(data);

  const { delivered } = await sendOtpEmail(user.email, code, otpPurpose);
  res.json({ message: "Code resent", devCode: delivered ? undefined : code });
});

app.post("/api/auth/forgot-password", async (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user) {
    return res.status(404).json({ error: "No account found with this email" });
  }

  const code = generateOtp();
  user.otp = { codeHash: hashOtp(code), purpose: "reset", expiresAt: Date.now() + OTP_TTL_MS };
  save(data);

  const { delivered } = await sendOtpEmail(user.email, code, "reset");
  res.json({ message: "We sent a password reset code to your email.", devCode: delivered ? undefined : code });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { email, code, newPassword } = req.body || {};
  if (!email || !code || !newPassword) {
    return res.status(400).json({ error: "Email, code and new password are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user || !user.otp || user.otp.purpose !== "reset") {
    return res.status(400).json({ error: "No pending reset request for this email" });
  }
  if (Date.now() > user.otp.expiresAt) {
    return res.status(400).json({ error: "Code expired, please request a new one" });
  }
  if (!verifyOtpCode(code, user.otp.codeHash)) {
    return res.status(400).json({ error: "Invalid code" });
  }

  user.passwordHash = hashPassword(newPassword);
  delete user.otp;
  save(data);

  res.json({ message: "Password reset successful. You can now log in." });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const data = load();
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  if (!user.emailVerified) {
    return res.status(403).json({
      error: "Please verify your email before logging in.",
      needsVerification: true,
      email: user.email,
    });
  }

  const token = signToken(user);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email } });
});

// ---------- Dashboard routes (protected, per-user) ----------

app.get("/api/months", authMiddleware, (req, res) => {
  const { transactions } = load();
  const own = transactions.filter((t) => t.userId === req.user.id);
  const months = [...new Set(own.map((t) => monthOf(t.date)))].sort();
  res.json({ months });
});

app.get("/api/dashboard", authMiddleware, (req, res) => {
  const data = load();
  const allTx = data.transactions.filter((t) => t.userId === req.user.id);
  const months = [...new Set(allTx.map((t) => monthOf(t.date)))].sort();
  if (months.length === 0) {
    return res.json({
      month: null,
      monthLabel: null,
      availableMonths: [],
      stats: { totalIncome: 0, totalExpenses: 0, netSavings: 0, savingsRate: 0, deltas: {} },
      spendingOverview: [],
      expensesByCategory: [],
      comparison: { rows: [], total: null, curLabel: null, prevLabel: null },
      recentTransactions: [],
      recentUploads: [],
      aiInsights: [],
    });
  }

  const month = months.includes(req.query.month) ? req.query.month : months[months.length - 1];
  const prevMonth = prevMonthKey(month);

  const curTx = allTx.filter((t) => monthOf(t.date) === month);
  const prevTx = allTx.filter((t) => monthOf(t.date) === prevMonth);

  const cur = summarize(curTx);
  const prev = summarize(prevTx);
  const savingsRate = cur.income ? (cur.savings / cur.income) * 100 : 0;
  const prevSavingsRate = prev.income ? (prev.savings / prev.income) * 100 : 0;

  const stats = {
    totalIncome: Math.round(cur.income * 100) / 100,
    totalExpenses: Math.round(cur.expenses * 100) / 100,
    netSavings: Math.round(cur.savings * 100) / 100,
    savingsRate: Math.round(savingsRate * 10) / 10,
    deltas: {
      income: fmtDelta(pctDelta(cur.income, prev.income)),
      expenses: fmtDelta(pctDelta(cur.expenses, prev.expenses)),
      savings: fmtDelta(pctDelta(cur.savings, prev.savings)),
      savingsRate: fmtDelta(savingsRate - prevSavingsRate),
    },
  };

  const last6 = [];
  let cursor = month;
  for (let i = 0; i < 6; i++) {
    last6.unshift(cursor);
    cursor = prevMonthKey(cursor);
  }
  const spendingOverview = last6.map((m) => {
    const s = summarize(allTx.filter((t) => monthOf(t.date) === m));
    return {
      month: monthLabel(m),
      income: Math.round(s.income),
      expenses: Math.round(s.expenses),
      savings: Math.round(s.savings),
    };
  });

  const expensesByCategory = categoryBreakdown(curTx);

  const curCatTotals = {};
  curTx.filter((t) => t.amount < 0).forEach((t) => {
    curCatTotals[t.category] = (curCatTotals[t.category] || 0) + Math.abs(t.amount);
  });
  const prevCatTotals = {};
  prevTx.filter((t) => t.amount < 0).forEach((t) => {
    prevCatTotals[t.category] = (prevCatTotals[t.category] || 0) + Math.abs(t.amount);
  });
  const allCategories = [...new Set([...Object.keys(curCatTotals), ...Object.keys(prevCatTotals)])];
  const comparisonRows = allCategories
    .map((category) => {
      const curAmt = curCatTotals[category] || 0;
      const prevAmt = prevCatTotals[category] || 0;
      return {
        category,
        prev: Math.round(prevAmt * 100) / 100,
        cur: Math.round(curAmt * 100) / 100,
        change: fmtDelta(pctDelta(curAmt, prevAmt)),
      };
    })
    .sort((a, b) => b.cur - a.cur);

  const recentTransactions = curTx
    .filter((t) => t.amount < 0)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);

  const aiInsights = [];
  const biggestIncrease = comparisonRows
    .filter((r) => r.prev > 0)
    .sort((a, b) => parseFloat(b.change) - parseFloat(a.change))[0];
  if (biggestIncrease && parseFloat(biggestIncrease.change) > 0) {
    aiInsights.push({
      text: `Your ${biggestIncrease.category} expenses increased ${biggestIncrease.change.replace("+", "")} compared to last month.`,
      icon: "trendingUp",
    });
  }
  if (savingsRate >= prevSavingsRate) {
    aiInsights.push({
      text: `Great job! Your savings rate improved by ${Math.abs(savingsRate - prevSavingsRate).toFixed(1)}% this month.`,
      icon: "sparkles",
    });
  } else {
    aiInsights.push({
      text: `Your savings rate dropped by ${Math.abs(savingsRate - prevSavingsRate).toFixed(1)}% this month.`,
      icon: "trendingUp",
    });
  }
  const biggestDecrease = comparisonRows
    .filter((r) => r.prev > 0)
    .sort((a, b) => parseFloat(a.change) - parseFloat(b.change))[0];
  if (biggestDecrease && parseFloat(biggestDecrease.change) < 0) {
    aiInsights.push({
      text: `You spent ${Math.abs(parseFloat(biggestDecrease.change)).toFixed(0)}% less on ${biggestDecrease.category} compared to last month.`,
      icon: "badgeCheck",
    });
  }

  const recentUploads = data.uploads
    .filter((u) => u.userId === req.user.id)
    .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));

  res.json({
    month,
    monthLabel: monthLabel(month),
    prevMonthLabel: monthLabel(prevMonth),
    availableMonths: months,
    stats,
    spendingOverview,
    expensesByCategory,
    comparison: {
      rows: comparisonRows,
      total: {
        prev: Math.round(prev.expenses * 100) / 100,
        cur: Math.round(cur.expenses * 100) / 100,
        change: fmtDelta(pctDelta(cur.expenses, prev.expenses)),
      },
      curLabel: monthLabel(month),
      prevLabel: monthLabel(prevMonth),
    },
    recentTransactions,
    recentUploads,
    aiInsights,
  });
});

app.post("/api/upload", authMiddleware, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const isCsv = /\.csv$/i.test(req.file.originalname) || req.file.mimetype.includes("csv");
  if (!isCsv) {
    return res.status(400).json({
      error: `"${req.file.originalname}" is not a CSV file. Only .csv statements are supported — please export your statement as CSV (date, description, amount columns) and try again.`,
    });
  }

  let parsed;
  try {
    parsed = parseCsv(req.file.buffer.toString("utf-8"));
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  const data = load();
  const uploadId = data.nextUploadId++;
  const months = [...new Set(parsed.transactions.map((t) => monthOf(t.date)))].sort();

  const uploadRecord = {
    id: uploadId,
    userId: req.user.id,
    name: req.file.originalname,
    size: req.file.size,
    uploadedAt: new Date().toISOString(),
    status: "Processed",
    transactionCount: parsed.transactions.length,
    months,
  };

  const newTransactions = parsed.transactions.map((t) => ({
    id: data.nextTransactionId++,
    ...t,
    uploadId,
    userId: req.user.id,
  }));

  data.uploads.push(uploadRecord);
  data.transactions.push(...newTransactions);
  save(data);

  emitToUser(req.user.id, "data:updated", { reason: "upload", uploadId });

  res.json({
    upload: uploadRecord,
    transactionCount: newTransactions.length,
    months,
    warnings: parsed.errors,
  });
});

app.get("/api/uploads", authMiddleware, (req, res) => {
  const { uploads } = load();
  res.json({
    uploads: uploads
      .filter((u) => u.userId === req.user.id)
      .sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1)),
  });
});

app.delete("/api/uploads/:id", authMiddleware, (req, res) => {
  const id = Number(req.params.id);
  const data = load();
  const upload = data.uploads.find((u) => u.id === id && u.userId === req.user.id);
  if (!upload) {
    return res.status(404).json({ error: "Upload not found" });
  }

  data.uploads = data.uploads.filter((u) => u.id !== id);
  data.transactions = data.transactions.filter((t) => t.uploadId !== id);
  save(data);

  emitToUser(req.user.id, "data:updated", { reason: "delete-upload", uploadId: id });

  res.json({ deleted: upload });
});

app.delete("/api/uploads", authMiddleware, (req, res) => {
  const data = load();
  const ownUploads = data.uploads.filter((u) => u.userId === req.user.id);
  const removedCount = ownUploads.length;
  data.uploads = data.uploads.filter((u) => u.userId !== req.user.id);
  data.transactions = data.transactions.filter((t) => !(t.userId === req.user.id && t.uploadId !== null));
  save(data);

  emitToUser(req.user.id, "data:updated", { reason: "delete-all-uploads" });

  res.json({ removedUploads: removedCount });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
