import { motion } from "framer-motion";
import { Wallet, CreditCard, PiggyBank, PieChart, ArrowUp, ArrowDown } from "lucide-react";
import CountUp from "./CountUp";

const icons = {
  wallet: Wallet,
  creditCard: CreditCard,
  piggyBank: PiggyBank,
  pieChart: PieChart,
};

export default function StatCards({ data }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {data.map((card, i) => {
        const Icon = icons[card.icon];
        const TrendIcon = card.positive ? ArrowUp : ArrowDown;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 * i, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            whileHover={{ y: -3 }}
            className="card-3d p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 font-medium">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1.5 tabular-nums">
                  <CountUp value={card.value} delay={150 * i} />
                </p>
              </div>
              <div
                className="icon-3d w-11 h-11 flex items-center justify-center shrink-0"
                style={{ background: card.iconBg }}
              >
                <Icon size={20} style={{ color: card.iconColor }} />
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 text-xs font-medium">
              <span
                className={`flex items-center gap-0.5 ${
                  card.positive ? "text-emerald-600" : "text-red-600"
                }`}
              >
                <TrendIcon size={12} strokeWidth={3} />
                {card.delta}
              </span>
              <span className="text-gray-400">{card.deltaLabel}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
