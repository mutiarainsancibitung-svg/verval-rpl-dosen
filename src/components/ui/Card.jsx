import { motion } from 'framer-motion';

export function Card({ children, className = '', animate = false, delay = 0, ...props }) {
  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay }}
        className={`bg-white rounded-2xl border border-slate-200/80 shadow-card ${className}`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-card ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
