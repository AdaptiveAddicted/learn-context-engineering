import RichText from '../ui/RichText.jsx';

/** Shared explanation panel shown after a question is answered. */
export default function Explanation({ correct, children, explanation }) {
  return (
    <div
      className="mt-4 rounded-xl border p-4"
      style={{
        borderColor: correct ? 'rgba(52,211,153,0.4)' : 'var(--border-strong)',
        background: correct ? 'rgba(52,211,153,0.06)' : 'var(--surface-raised)',
      }}
      role="status"
    >
      {children}
      {explanation && (
        <div className={children ? 'mt-3' : undefined}>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-body-muted">
            Why
          </p>
          <RichText text={explanation} className="text-sm leading-relaxed text-body-secondary" />
        </div>
      )}
    </div>
  );
}
