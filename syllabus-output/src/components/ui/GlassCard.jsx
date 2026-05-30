import { forwardRef } from 'react';
import { cx } from '../../lib/utils.js';

/** Reusable glassmorphism container. Falls back to a solid surface via the
 *  `.glass` utility's @supports rule in design-tokens.css. */
const GlassCard = forwardRef(function GlassCard(
  { children, className, glow = false, as: Tag = 'div', style, ...props },
  ref
) {
  return (
    <Tag
      ref={ref}
      className={cx('glass rounded-2xl', className)}
      style={{ boxShadow: glow ? 'var(--glow-primary)' : undefined, ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
});

export default GlassCard;
