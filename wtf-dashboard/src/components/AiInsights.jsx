import { motion } from "framer-motion";
import { TrendingUp, Sparkles, BadgeCheck } from "lucide-react";

const ICON_STYLE = {
  trendingUp: { icon: TrendingUp, bg: "#fff7ed", color: "#f97316" },
  sparkles: { icon: Sparkles, bg: "#ecfdf5", color: "#10b981" },
  badgeCheck: { icon: BadgeCheck, bg: "#eff6ff", color: "#2563eb" },
};

export default function AiInsights({ data }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.36, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card-3d p-5"
    >
      <h2 className="font-semibold text-gray-900 mb-4">AI Insights</h2>

      <div className="flex flex-col gap-3">
        {data.length === 0 && (
          <p className="text-sm text-gray-400 py-6 text-center">
            Upload more statements to unlock insights.
          </p>
        )}
        {data.map((insight, i) => {
          const style = ICON_STYLE[insight.icon] || ICON_STYLE.sparkles;
          const Icon = style.icon;
          return (
            <motion.div
              key={insight.text}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.08, duration: 0.35 }}
              className="flex items-start gap-3 p-3 rounded-xl bg-gray-50"
            >
              <div
                className="icon-3d w-9 h-9 flex items-center justify-center shrink-0"
                style={{ background: style.bg }}
              >
                <Icon size={16} style={{ color: style.color }} />
              </div>
              <div>
                <p className="text-sm text-gray-700 leading-snug">{insight.text}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
