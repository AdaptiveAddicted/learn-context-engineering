import {
  AlertCircle,
  Cloud,
  Info,
  Lightbulb,
  Package,
  Sparkles,
  Target,
} from 'lucide-react';
import RichText from '../ui/RichText.jsx';

// Maps lesson callout `style` values to an icon, accent color, and label.
const VARIANTS = {
  note: { color: 'var(--info)', icon: Info, label: 'Note' },
  tip: { color: 'var(--accent)', icon: Lightbulb, label: 'Tip' },
  'interview-tip': { color: 'var(--primary)', icon: Target, label: 'Interview Tip' },
  warning: { color: 'var(--warning)', icon: AlertCircle, label: 'Warning' },
  important: { color: 'var(--primary)', icon: Sparkles, label: 'Important' },
  pitfall: { color: 'var(--error)', icon: AlertCircle, label: 'Pitfall' },
  microsoft: { color: '#38bdf8', icon: Cloud, label: 'Microsoft stack' },
  oss: { color: 'var(--success)', icon: Package, label: 'Open source' },
};

/** Color-coded informational block: tinted glass, 3px left accent bar, icon. */
export default function Callout({ style = 'note', body }) {
  const v = VARIANTS[style] ?? VARIANTS.note;
  const Icon = v.icon;
  return (
    <aside
      className="relative overflow-hidden rounded-lg py-4 pl-5 pr-4"
      style={{
        background: `color-mix(in srgb, ${v.color} 8%, transparent)`,
        borderLeft: `3px solid ${v.color}`,
      }}
    >
      <div className="mb-1.5 flex items-center gap-2">
        <Icon size={16} style={{ color: v.color }} aria-hidden="true" />
        <span
          className="text-xs font-semibold uppercase tracking-wide"
          style={{ color: v.color }}
        >
          {v.label}
        </span>
      </div>
      <RichText text={body} className="text-[0.95rem] leading-relaxed text-body-secondary" />
    </aside>
  );
}
