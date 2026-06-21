const CATEGORY_COLORS = {
  Housing: "#2563eb",
  "Food & Dining": "#ef4444",
  Transportation: "#f59e0b",
  Shopping: "#a78bfa",
  Entertainment: "#7c3aed",
  "Bills & Utilities": "#38bdf8",
  Income: "#10b981",
  Other: "#cbd5e1",
};

const KEYWORD_MAP = [
  { category: "Housing", keywords: ["rent", "mortgage", "hoa", "landlord", "apartment"] },
  {
    category: "Food & Dining",
    keywords: [
      "walmart", "whole foods", "restaurant", "mcdonald", "starbucks",
      "doordash", "grubhub", "food", "grocery", "kroger", "safeway",
      "chipotle", "cafe", "diner", "uber eats",
    ],
  },
  {
    category: "Transportation",
    keywords: ["shell", "gas station", "chevron", "uber", "lyft", "parking", "transit", "fuel", "exxon", "bp "],
  },
  { category: "Shopping", keywords: ["amazon", "target", "best buy", "ebay", "shop", "mall", "store"] },
  {
    category: "Entertainment",
    keywords: ["netflix", "spotify", "hulu", "disney", "movie", "cinema", "game", "concert", "theatre"],
  },
  {
    category: "Bills & Utilities",
    keywords: [
      "electric", "water bill", "internet", "comcast", "verizon", "at&t",
      "att ", "utility", "insurance", "phone bill", "xfinity",
    ],
  },
  { category: "Income", keywords: ["salary", "payroll", "deposit", "income", "paycheck", "direct dep"] },
];

function categorize(description, amount) {
  const desc = (description || "").toLowerCase();

  for (const { category, keywords } of KEYWORD_MAP) {
    if (keywords.some((k) => desc.includes(k))) {
      return category;
    }
  }

  return amount > 0 ? "Income" : "Other";
}

module.exports = { categorize, CATEGORY_COLORS };
