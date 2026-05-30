import { motion } from 'framer-motion';
import { cx } from '../../lib/utils.js';

/** Thin gradient progress bar with an optional one-shot shine sweep. */
export default function ModuleProgress({ value = 0, shine = false, className }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      className={cx('relative h-2 w-full overflow-hidden rounded-full', shine && 'shine', className)}
      style={{ background: 'var(--border)' }}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className="h-full rounded-full"
        style={{ background: 'var(--gradient-hero)' }}
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
