import { useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ChevronDown } from "lucide-react";

const legend = [
  { key: "income", label: "Income", color: "#10b981" },
  { key: "expenses", label: "Expenses", color: "#ef4444" },
  { key: "savings", label: "Savings", color: "#3b82f6" },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white shadow-lg border border-gray-100 px-3 py-2 text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}: ${p.value.toLocaleString()}
        </p>
      ))}
    </div>
  );
}

export default function SpendingOverview({ data }) {
  const [range, setRange] = useState("Monthly");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5 lg:col-span-2"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">Spending Overview</h2>
        <div className="relative">
          <button
            onClick={() => setRange(range === "Monthly" ? "Weekly" : "Monthly")}
            className="btn-3d btn-3d-ghost text-xs px-3 py-1.5 text-gray-600"
          >
            {range}
            <ChevronDown size={14} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-5 mb-2 text-xs font-medium text-gray-500">
        {legend.map((l) => (
          <span key={l.key} className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: l.color }}
            />
            {l.label}
          </span>
        ))}
      </div>

      <div className="h-72 -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="#f1f2f4" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v) => `$${v / 1000}K`}
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              width={42}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#10b981"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#10b981", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              isAnimationActive
              animationDuration={1200}
              animationEasing="ease-out"
            />
            <Line
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="#ef4444"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#ef4444", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              isAnimationActive
              animationDuration={1200}
              animationEasing="ease-out"
              animationBegin={150}
            />
            <Line
              type="monotone"
              dataKey="savings"
              name="Savings"
              stroke="#3b82f6"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#3b82f6", strokeWidth: 0 }}
              activeDot={{ r: 6 }}
              isAnimationActive
              animationDuration={1200}
              animationEasing="ease-out"
              animationBegin={300}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
