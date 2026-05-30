import { Target } from 'lucide-react';

/** Learning-objectives card shown at the top of a lesson. */
export default function ObjectivesCard({ objectives = [] }) {
  if (!objectives.length) return null;
  return (
    <section
      className="rounded-2xl border p-6"
      style={{ background: 'var(--gradient-card)', borderColor: 'var(--glass-border)' }}
      aria-labelledby="objectives-heading"
    >
      <h2
        id="objectives-heading"
        className="mb-4 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-body-secondary"
      >
        <Target size={16} style={{ color: 'var(--primary)' }} aria-hidden="true" />
        Learning Objectives
      </h2>
      <ul className="space-y-2.5">
        {objectives.map((o, i) => (
          <li key={i} className="flex gap-3 text-[0.95rem] text-body-secondary">
            <Target
              size={16}
              className="mt-1 shrink-0"
              style={{ color: 'var(--accent)' }}
              aria-hidden="true"
            />
            <span>{o}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
