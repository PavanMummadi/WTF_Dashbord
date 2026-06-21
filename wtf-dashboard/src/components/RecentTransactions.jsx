import { motion } from "framer-motion";
import { ShoppingCart, Fuel, Package, Tv, Leaf, Home, Receipt, HelpCircle } from "lucide-react";

const CATEGORY_STYLE = {
  Housing: { icon: Home, bg: "#dbeafe", color: "#2563eb" },
  "Food & Dining": { icon: Leaf, bg: "#dcfce7", color: "#16a34a" },
  Transportation: { icon: Fuel, bg: "#fee2e2", color: "#f97316" },
  Shopping: { icon: ShoppingCart, bg: "#ede9fe", color: "#7c3aed" },
  Entertainment: { icon: Tv, bg: "#fee2e2", color: "#dc2626" },
  "Bills & Utilities": { icon: Receipt, bg: "#e0f2fe", color: "#0284c7" },
  Other: { icon: Package, bg: "#f3f4f6", color: "#6b7280" },
};

function fallback() {
  return { icon: HelpCircle, bg: "#f3f4f6", color: "#6b7280" };
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function RecentTransactions({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.32, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
        <button className="text-sm text-emerald-600 font-medium hover:text-emerald-700">
          View All
        </button>
      </div>

      <div className="flex flex-col">
        {data.length === 0 && (
          <p className="text-sm text-gray-400 py-6 text-center">No transactions this month yet.</p>
        )}
        {data.map((t, i) => {
          const style = CATEGORY_STYLE[t.category] || fallback();
          const Icon = style.icon;
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.06, duration: 0.35 }}
              className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="icon-3d w-10 h-10 flex items-center justify-center shrink-0"
                  style={{ background: style.bg }}
                >
                  <Icon size={18} style={{ color: style.color }} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{t.description}</p>
                  <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                </div>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-sm font-semibold text-gray-900">
                  -${Math.abs(t.amount).toFixed(2)}
                </p>
                <p className="text-xs text-gray-400">{t.category}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
