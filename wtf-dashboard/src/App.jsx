import { useEffect, useState, useCallback, useRef } from "react";
import { io } from "socket.io-client";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatCards from "./components/StatCards";
import SpendingOverview from "./components/SpendingOverview";
import ExpensesByCategory from "./components/ExpensesByCategory";
import ComparisonTable from "./components/ComparisonTable";
import RecentTransactions from "./components/RecentTransactions";
import AiInsights from "./components/AiInsights";
import RecentUploads from "./components/RecentUploads";
import Toast from "./components/Toast";
import AuthScreen from "./components/AuthScreen";
import { getDashboard, uploadStatement, deleteUpload, deleteAllUploads, getToken, API_BASE } from "./api";
import { navItems } from "./data/mockData";
import { useAuth } from "./AuthContext";

const STAT_META = [
  { key: "totalIncome", deltaKey: "income", label: "Total Income", icon: "wallet", iconBg: "#dcfce7", iconColor: "#16a34a", format: "currency" },
  { key: "totalExpenses", deltaKey: "expenses", label: "Total Expenses", icon: "creditCard", iconBg: "#fee2e2", iconColor: "#dc2626", format: "currency" },
  { key: "netSavings", deltaKey: "savings", label: "Net Savings", icon: "piggyBank", iconBg: "#dbeafe", iconColor: "#2563eb", format: "currency" },
  { key: "savingsRate", deltaKey: "savingsRate", label: "Savings Rate", icon: "pieChart", iconBg: "#ede9fe", iconColor: "#7c3aed", format: "percent" },
];

function formatValue(num, format) {
  if (format === "percent") return `${num.toFixed(1)}%`;
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function monthValueLabel(m) {
  const [y, mo] = m.split("-").map(Number);
  return {
    value: m,
    label: new Date(y, mo - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" }),
  };
}

let toastId = 0;

function App() {
  const { user, token, loading: authLoading, logout } = useAuth();
  const [active, setActive] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const pushToast = useCallback((toast) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const loadDashboard = useCallback(async (month) => {
    setLoading(true);
    try {
      const data = await getDashboard(month);
      setDashboard(data);
      setSelectedMonth(data.month);
      setError(null);
    } catch (err) {
      if (err.message?.includes("Authentication") || err.message?.includes("expired session")) {
        logout();
        return;
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!token) return;
    loadDashboard();
  }, [loadDashboard, token]);

  useEffect(() => {
    if (!token) return;
    const socket = io(API_BASE, { auth: { token: getToken() } });
    socketRef.current = socket;
    socket.on("data:updated", () => {
      loadDashboard(selectedMonth);
      pushToast({ type: "success", title: "Dashboard updated", description: "New data synced in realtime." });
    });
    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleUpload = async (file) => {
    const isCsv = /\.csv$/i.test(file.name) || file.type.includes("csv");
    if (!isCsv) {
      pushToast({
        type: "error",
        title: "Invalid file format",
        description: `"${file.name}" isn't a CSV file. Please upload your statement as a .csv file.`,
      });
      return;
    }
    setUploading(true);
    try {
      const result = await uploadStatement(file);
      pushToast({
        type: "success",
        title: "Statement uploaded successfully",
        description: `${result.transactionCount} transactions found in ${file.name}.`,
      });
      await loadDashboard(result.months[result.months.length - 1]);
    } catch (err) {
      pushToast({
        type: "error",
        title: "Upload failed",
        description: err.message,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteUpload = async (id) => {
    try {
      await deleteUpload(id);
      pushToast({ type: "success", title: "Statement deleted" });
      await loadDashboard(selectedMonth);
    } catch (err) {
      pushToast({ type: "error", title: "Couldn't delete statement", description: err.message });
    }
  };

  const handleDeleteAllUploads = async () => {
    if (!window.confirm("Delete all uploaded statements? This can't be undone.")) return;
    try {
      await deleteAllUploads();
      pushToast({ type: "success", title: "All statements deleted" });
      await loadDashboard();
    } catch (err) {
      pushToast({ type: "error", title: "Couldn't delete statements", description: err.message });
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#11161b] text-gray-400">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (loading && !dashboard) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4f6f8] text-gray-400">
        Loading dashboard...
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#f4f6f8] text-gray-500 gap-2 px-4 text-center">
        <p className="font-medium text-gray-700">Couldn't reach the API server.</p>
        <p className="text-sm">{error}</p>
        <p className="text-sm">Make sure the backend is running on port 4000 (cd server && npm start).</p>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f4f6f8] text-gray-400">
        Loading dashboard...
      </div>
    );
  }

  const statCards = STAT_META.map((m) => {
    const delta = dashboard.stats.deltas?.[m.deltaKey] ?? "+0.0%";
    return {
      label: m.label,
      value: formatValue(dashboard.stats[m.key], m.format),
      delta,
      deltaLabel: `vs ${dashboard.prevMonthLabel || "last month"}`,
      positive: !delta.startsWith("-"),
      icon: m.icon,
      iconBg: m.iconBg,
      iconColor: m.iconColor,
    };
  });

  const categoryTotal = dashboard.expensesByCategory.reduce((sum, c) => sum + c.value, 0);
  const monthOptions = dashboard.availableMonths.map(monthValueLabel).reverse();

  return (
    <div className="flex min-h-screen bg-[#f4f6f8]">
      <Toast toasts={toasts} onDismiss={dismissToast} />
      <Sidebar
        navItems={navItems}
        active={active}
        onNavigate={(label) => {
          setActive(label);
          setSidebarOpen(false);
        }}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={logout}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          onUpload={handleUpload}
          uploading={uploading}
          monthLabel={dashboard.monthLabel}
          availableMonths={monthOptions}
          onMonthChange={(m) => loadDashboard(m)}
          userName={user?.name}
        />

        <StatCards data={statCards} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <SpendingOverview data={dashboard.spendingOverview} />
          <ExpensesByCategory data={dashboard.expensesByCategory} total={categoryTotal} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <ComparisonTable
            rows={dashboard.comparison.rows}
            total={dashboard.comparison.total}
            curLabel={dashboard.comparison.curLabel}
            prevLabel={dashboard.comparison.prevLabel}
          />
          <RecentTransactions data={dashboard.recentTransactions} />
          <AiInsights data={dashboard.aiInsights} />
        </div>

        <RecentUploads
          data={dashboard.recentUploads}
          onDelete={handleDeleteUpload}
          onDeleteAll={handleDeleteAllUploads}
        />
      </main>
    </div>
  );
}

export default App;
