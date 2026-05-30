import { motion } from 'framer-motion';
import { cx } from '../../lib/utils.js';

const base =
  'inline-flex items-center justify-center gap-2 font-medium rounded-xl ' +
  'transition-colors focus-visible:outline-none disabled:opacity-50 disabled:pointer-events-none';

const sizes = {
  sm: 'text-sm px-3 py-1.5 min-h-[36px]',
  md: 'text-sm px-4 py-2.5 min-h-[44px]',
  lg: 'text-base px-6 py-3 min-h-[48px]',
};

/**
 * Gradient / glass button with spring hover. Use `variant`:
 *  - primary: gradient fill
 *  - secondary: glass surface
 *  - ghost: transparent, hover surface
 *  - outline: bordered
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  style,
  ...props
}) {
  const variants = {
    primary: 'text-white',
    secondary: 'glass text-body hover:bg-surface-hover',
    ghost: 'text-body-secondary hover:text-body hover:bg-white/5',
    outline: 'border text-body hover:bg-white/5',
  };

  const variantStyle =
    variant === 'primary'
      ? { background: 'var(--gradient-hero)', boxShadow: 'var(--glow-primary)' }
      : variant === 'outline'
        ? { borderColor: 'var(--border-strong)' }
        : undefined;

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={cx(base, sizes[size], variants[variant], className)}
      style={{ ...variantStyle, ...style }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
