import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CONFETTI_COLORS } from '../../lib/constants.js';
import { prefersReducedMotion } from '../../lib/utils.js';

/**
 * Particle burst. Render with `trigger` toggled true to fire. Respects
 * prefers-reduced-motion by rendering nothing.
 */
export default function ConfettiEffect({ trigger, count = 40 }) {
  const particles = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: 50 + (Math.random() - 0.5) * 40,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: Math.random() * 0.25,
        angle: (Math.random() - 0.5) * 720,
        dx: (Math.random() - 0.5) * 320,
        dy: -260 - Math.random() * 260,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [trigger, count]
  );

  if (!trigger || prefersReducedMotion()) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden="true">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute block h-2.5 w-2.5 rounded-[2px]"
          style={{ left: `${p.x}%`, top: '46%', background: p.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
          animate={{ x: p.dx, y: p.dy, opacity: 0, scale: 0.3, rotate: p.angle }}
          transition={{ duration: 1.2 + Math.random() * 0.5, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
