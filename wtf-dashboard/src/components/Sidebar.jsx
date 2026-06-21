import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Upload,
  ListChecks,
  BarChart3,
  GitCompareArrows,
  Wallet2,
  Target,
  Sparkles,
  Settings,
  X,
  LogOut,
} from "lucide-react";

const icons = {
  layoutDashboard: LayoutDashboard,
  upload: Upload,
  listChecks: ListChecks,
  barChart3: BarChart3,
  gitCompareArrows: GitCompareArrows,
  wallet2: Wallet2,
  target: Target,
  sparkles: Sparkles,
  settings: Settings,
};

export default function Sidebar({ navItems, active, onNavigate, open, onClose, user, onLogout }) {
  const initials = (user?.name || "?")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <motion.aside
        initial={{ x: -24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed lg:static top-0 left-0 h-full lg:h-auto z-50 w-72 shrink-0 bg-[#11161b] text-gray-300 flex flex-col px-4 py-6 transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-2 mb-8">
          <div>
            <div className="text-2xl font-extrabold tracking-tight">
              <span className="text-emerald-400">WTF</span>{" "}
              <span className="text-white">Dashboard</span>
            </div>
            <div className="text-[11px] text-gray-500 -mt-1">We Track Funds</div>
          </div>
          <button
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 flex flex-col gap-1">
          {navItems.map((item, i) => {
            const Icon = icons[item.icon];
            const isActive = item.label === active;
            return (
              <motion.button
                key={item.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.35 }}
                onClick={() => onNavigate(item.label)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? "bg-emerald-500/15 text-emerald-400 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.25)]"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
                {item.label}
              </motion.button>
            );
          })}
        </nav>

        <div className="mt-4 flex items-center gap-3 px-2 pt-4 border-t border-white/5">
          <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center text-sm font-semibold shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">{user?.name || "Guest"}</div>
            <div className="text-xs text-gray-500 truncate">{user?.email || ""}</div>
          </div>
          <button
            onClick={onLogout}
            title="Log out"
            className="text-gray-500 hover:text-red-400 transition-colors shrink-0"
          >
            <LogOut size={16} />
          </button>
        </div>
      </motion.aside>
    </>
  );
}
