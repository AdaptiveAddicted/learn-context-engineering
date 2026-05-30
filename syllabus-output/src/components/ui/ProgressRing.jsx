import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/utils.js';

/**
 * Circular progress ring with a gradient stroke and an animated number
 * counter. `value` is 0..1.
 */
export default function ProgressRing({
  value = 0,
  size = 132,
  stroke = 10,
  label = 'complete',
  showPercent = true,
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));
  const offset = circumference * (1 - clamped);

  const [display, setDisplay] = useState(prefersReducedMotion() ? Math.round(clamped * 100) : 0);
  const rafRef = useRef();

  useEffect(() => {
    if (prefersReducedMotion()) {
      setDisplay(Math.round(clamped * 100));
      return undefined;
    }
    const target = Math.round(clamped * 100);
    const start = performance.now();
    const from = 0;
    const duration = 800;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (target - from) * eased));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [clamped]);

  return (
    <div
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Progress: ${Math.round(clamped * 100)}% ${label}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#ring-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute grid place-items-center text-center">
        {showPercent && (
          <span className="font-display text-2xl font-bold text-body">{display}%</span>
        )}
        <span className="text-xs text-body-muted">{label}</span>
      </div>
    </div>
  );
}
