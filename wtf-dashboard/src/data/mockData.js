export const statCards = [
  {
    label: "Total Income",
    value: "$5,650.00",
    delta: "+12.5%",
    deltaLabel: "vs Apr 2026",
    positive: true,
    icon: "wallet",
    iconBg: "#dcfce7",
    iconColor: "#16a34a",
  },
  {
    label: "Total Expenses",
    value: "$3,285.45",
    delta: "+8.4%",
    deltaLabel: "vs Apr 2026",
    positive: true,
    icon: "creditCard",
    iconBg: "#fee2e2",
    iconColor: "#dc2626",
  },
  {
    label: "Net Savings",
    value: "$2,364.55",
    delta: "+18.7%",
    deltaLabel: "vs Apr 2026",
    positive: true,
    icon: "piggyBank",
    iconBg: "#dbeafe",
    iconColor: "#2563eb",
  },
  {
    label: "Savings Rate",
    value: "41.8%",
    delta: "+4.2%",
    deltaLabel: "vs Apr 2026",
    positive: true,
    icon: "pieChart",
    iconBg: "#ede9fe",
    iconColor: "#7c3aed",
  },
];

export const spendingOverview = [
  { month: "Dec 2025", income: 3800, expenses: 2700, savings: 1100 },
  { month: "Jan 2026", income: 4500, expenses: 3650, savings: 850 },
  { month: "Feb 2026", income: 3950, expenses: 2900, savings: 1050 },
  { month: "Mar 2026", income: 4650, expenses: 3500, savings: 1150 },
  { month: "Apr 2026", income: 4350, expenses: 3037, savings: 1313 },
  { month: "May 2026", income: 5650, expenses: 3285, savings: 2365 },
];

export const expensesByCategory = [
  { name: "Housing", value: 1321.0, percent: 40.2, color: "#2563eb" },
  { name: "Food & Dining", value: 614.35, percent: 18.7, color: "#ef4444" },
  { name: "Transportation", value: 443.4, percent: 13.5, color: "#f59e0b" },
  { name: "Shopping", value: 321.75, percent: 9.8, color: "#a78bfa" },
  { name: "Entertainment", value: 236.8, percent: 7.2, color: "#7c3aed" },
  { name: "Bills & Utilities", value: 199.0, percent: 6.1, color: "#38bdf8" },
  { name: "Other", value: 148.15, percent: 4.5, color: "#cbd5e1" },
];

export const monthComparison = [
  { category: "Housing", apr: 1250.0, may: 1321.0, change: "+5.68%" },
  { category: "Food & Dining", apr: 560.2, may: 614.35, change: "+9.66%" },
  { category: "Transportation", apr: 420.5, may: 443.4, change: "+5.45%" },
  { category: "Shopping", apr: 280.6, may: 321.75, change: "+14.65%" },
  { category: "Entertainment", apr: 210.3, may: 236.8, change: "+12.60%" },
  { category: "Bills & Utilities", apr: 195.0, may: 199.0, change: "+2.05%" },
  { category: "Other", apr: 120.4, may: 148.15, change: "+22.99%" },
];

export const monthComparisonTotal = { apr: 3037.0, may: 3285.45, change: "+8.18%" };

export const recentTransactions = [
  {
    name: "Walmart Supercenter",
    date: "May 31, 2026",
    amount: -78.64,
    category: "Shopping",
    icon: "shoppingCart",
    bg: "#ede9fe",
    color: "#7c3aed",
  },
  {
    name: "Shell Gas Station",
    date: "May 30, 2026",
    amount: -45.2,
    category: "Transportation",
    icon: "fuel",
    bg: "#fee2e2",
    color: "#f97316",
  },
  {
    name: "Amazon.com",
    date: "May 30, 2026",
    amount: -129.99,
    category: "Shopping",
    icon: "package",
    bg: "#fef3c7",
    color: "#1f2937",
  },
  {
    name: "Netflix",
    date: "May 29, 2026",
    amount: -15.49,
    category: "Entertainment",
    icon: "tv",
    bg: "#fee2e2",
    color: "#dc2626",
  },
  {
    name: "Whole Foods Market",
    date: "May 28, 2026",
    amount: -65.73,
    category: "Food & Dining",
    icon: "leaf",
    bg: "#dcfce7",
    color: "#16a34a",
  },
];

export const aiInsights = [
  {
    text: "Your Food & Dining expenses increased 9.66% compared to last month.",
    icon: "trendingUp",
    bg: "#fff7ed",
    color: "#f97316",
  },
  {
    text: "Great job! Your savings rate improved by 4.2% this month.",
    icon: "sparkles",
    bg: "#ecfdf5",
    color: "#10b981",
  },
  {
    text: "You spent 22% less on Entertainment compared to last month.",
    icon: "badgeCheck",
    bg: "#eff6ff",
    color: "#2563eb",
  },
];

export const recentUploads = [
  { name: "May_Statement.pdf", date: "May 31, 2026", size: "2.4 MB", status: "Processed" },
  { name: "April_Statement.pdf", date: "Apr 30, 2026", size: "2.1 MB", status: "Processed" },
  { name: "Mar_Statement.pdf", date: "Mar 31, 2026", size: "1.8 MB", status: "Processed" },
];

export const navItems = [
  { label: "Dashboard", icon: "layoutDashboard" },
  { label: "Upload Statement", icon: "upload" },
  { label: "Transactions", icon: "listChecks" },
  { label: "Reports", icon: "barChart3" },
  { label: "Compare", icon: "gitCompareArrows" },
  { label: "Budgets", icon: "wallet2" },
  { label: "Goals", icon: "target" },
  { label: "AI Insights", icon: "sparkles" },
  { label: "Settings", icon: "settings" },
];
