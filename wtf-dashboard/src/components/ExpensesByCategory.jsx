import { useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { ChevronDown } from "lucide-react";

export default function ExpensesByCategory({ data, total }) {
  const [range, setRange] = useState("This Month");

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">Expenses by Category</h2>
        <button
          onClick={() => setRange(range === "This Month" ? "Last Month" : "This Month")}
          className="btn-3d btn-3d-ghost text-xs px-3 py-1.5 text-gray-600"
        >
          {range}
          <ChevronDown size={14} />
        </button>
      </div>

      <div className="relative h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={2}
              isAnimationActive
              animationDuration={1100}
              animationEasing="ease-out"
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="none" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-gray-900">
            ${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span className="text-xs text-gray-500">Total</span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 mt-4">
        {data.map((c, i) => (
          <motion.div
            key={c.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.05, duration: 0.3 }}
            className="flex items-center justify-between text-sm"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: c.color }}
              />
              <span className="text-gray-600 truncate">{c.name}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-gray-400 text-xs">{c.percent}%</span>
              <span className="font-medium text-gray-900 tabular-nums">
                ${c.value.toFixed(2)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <button className="btn-3d btn-3d-ghost w-full text-sm mt-4 py-2.5 text-gray-700">
        View All Categories
      </button>
    </motion.div>
  );
}
