import { Sparkles } from 'lucide-react';
import RichText from '../ui/RichText.jsx';

/** "Key Takeaways" summary card shown at the end of a lesson. */
export default function KeyTakeaways({ items = [] }) {
  return (
    <section
      className="rounded-2xl border p-6"
      style={{ background: 'var(--gradient-card)', borderColor: 'var(--glass-border)' }}
      aria-labelledby="takeaways-heading"
    >
      <h2
        id="takeaways-heading"
        className="mb-4 flex items-center gap-2 font-display text-lg font-semibold text-body"
      >
        <Sparkles size={18} style={{ color: 'var(--accent)' }} aria-hidden="true" />
        Key Takeaways
      </h2>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="flex gap-3">
            <span
              className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
              style={{ background: 'var(--gradient-hero)' }}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <RichText text={item} className="text-[0.95rem] leading-relaxed text-body-secondary" />
          </li>
        ))}
      </ul>
    </section>
  );
}
