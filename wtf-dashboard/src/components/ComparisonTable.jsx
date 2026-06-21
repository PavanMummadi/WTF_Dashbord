import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function ComparisonTable({ rows, total, curLabel, prevLabel }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-900">This Month vs Last Month</h2>
      </div>

      {rows.length === 0 ? (
        <p className="text-sm text-gray-400 py-6 text-center">Not enough data to compare yet.</p>
      ) : (
        <div className="overflow-x-auto -mx-1">
          <table className="w-full text-sm min-w-[420px]">
            <thead>
              <tr className="text-left text-gray-400 text-xs">
                <th className="font-medium py-2 px-1">Category</th>
                <th className="font-medium py-2 px-1">{prevLabel}</th>
                <th className="font-medium py-2 px-1">{curLabel}</th>
                <th className="font-medium py-2 px-1">Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const isUp = !r.change.startsWith("-");
                const TrendIcon = isUp ? TrendingUp : TrendingDown;
                return (
                  <motion.tr
                    key={r.category}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 + i * 0.04 }}
                    className="border-t border-gray-100"
                  >
                    <td className="py-2.5 px-1 text-gray-700">{r.category}</td>
                    <td className="py-2.5 px-1 text-gray-500">${r.prev.toFixed(2)}</td>
                    <td className="py-2.5 px-1 text-gray-900 font-medium">${r.cur.toFixed(2)}</td>
                    <td
                      className={`py-2.5 px-1 font-medium flex items-center gap-1 ${
                        isUp ? "text-red-500" : "text-emerald-600"
                      }`}
                    >
                      <TrendIcon size={12} />
                      {r.change}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
            {total && (
              <tfoot>
                <tr className="border-t-2 border-gray-200">
                  <td className="py-2.5 px-1 font-semibold text-gray-900">Total</td>
                  <td className="py-2.5 px-1 font-semibold text-gray-700">
                    ${total.prev.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-1 font-semibold text-gray-900">
                    ${total.cur.toFixed(2)}
                  </td>
                  <td
                    className={`py-2.5 px-1 font-semibold flex items-center gap-1 ${
                      !total.change.startsWith("-") ? "text-red-500" : "text-emerald-600"
                    }`}
                  >
                    {!total.change.startsWith("-") ? (
                      <TrendingUp size={12} />
                    ) : (
                      <TrendingDown size={12} />
                    )}
                    {total.change}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </motion.div>
  );
}
