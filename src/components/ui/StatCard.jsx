import { motion } from 'framer-motion';

const ACCENT_MAP = {
  blue: {
    tint: '#eaf2ff',
    color: '#397bd5',
  },
  teal: {
    tint: '#e7f8f1',
    color: '#1caa78',
  },
  yellow: {
    tint: '#fff5df',
    color: '#d99a2b',
  },
  coral: {
    tint: '#fff0ed',
    color: '#e57969',
  },
  navy: {
    tint: '#eaf2ff',
    color: '#173b68',
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  symbol,
  accent = 'blue',
  delay = 0,
}) {
  const styles = ACCENT_MAP[accent] || ACCENT_MAP.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay }}
      className="bg-white border border-[#e7edf4] rounded-2xl p-4 sm:p-[18px] rpl-shadow relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="absolute w-[75px] h-[75px] rounded-full -right-6 -top-7 pointer-events-none"
        style={{ background: styles.tint }}
      />
      <div className="flex items-center justify-between relative z-10 gap-2">
        <span className="text-xs font-bold text-[#7b8ba0]">{title}</span>
        <span
          className="w-[31px] h-[31px] rounded-[10px] grid place-items-center text-sm font-bold shrink-0"
          style={{ background: styles.tint, color: styles.color }}
        >
          {Icon ? <Icon className="h-4 w-4" /> : symbol}
        </span>
      </div>
      <div className="font-display text-2xl sm:text-[26px] font-extrabold text-[#173b68] mt-3 relative z-10">
        {value}
      </div>
      {subtitle && (
        <div className="text-[11px] text-[#7b8ba0] mt-1 relative z-10">
          {subtitle}
        </div>
      )}
    </motion.div>
  );
}
