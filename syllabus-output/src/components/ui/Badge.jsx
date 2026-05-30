import { cx } from '../../lib/utils.js';

const tones = {
  primary: { color: 'var(--primary)', bg: 'rgba(99,102,241,0.14)' },
  accent: { color: 'var(--accent)', bg: 'rgba(34,211,238,0.14)' },
  success: { color: 'var(--success)', bg: 'rgba(52,211,153,0.14)' },
  warning: { color: 'var(--warning)', bg: 'rgba(251,191,36,0.14)' },
  error: { color: 'var(--error)', bg: 'rgba(248,113,113,0.14)' },
  info: { color: 'var(--info)', bg: 'rgba(56,189,248,0.14)' },
  muted: { color: 'var(--text-muted)', bg: 'rgba(100,116,139,0.14)' },
};

export default function Badge({ children, tone = 'primary', className, icon: Icon }) {
  const t = tones[tone] ?? tones.primary;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
        className
      )}
      style={{ color: t.color, background: t.bg }}
    >
      {Icon && <Icon size={13} aria-hidden="true" />}
      {children}
    </span>
  );
}
