import { motion } from 'framer-motion';

export function ProgressBar({ value = 0, color = 'teal', heightClass = 'h-2.5', className = '' }) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  const barColor =
    color === 'blue'
      ? 'bg-brand-blue'
      : color === 'navy'
      ? 'bg-navy'
      : color === 'coral'
      ? 'bg-brand-coral'
      : 'bg-brand-teal';

  return (
    <div
      className={`w-full bg-slate-100 rounded-lg overflow-hidden ${heightClass} ${className}`}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${safeValue}%` }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className={`h-full rounded-lg ${barColor}`}
      />
    </div>
  );
}
