import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import Explanation from './Explanation.jsx';

/**
 * Code-completion question. `codeTemplate` contains placeholders like ___1___
 * that map to `blanks: [{ id, answer, hint }]`. The learner fills inputs that
 * are interleaved into the rendered template.
 */
export default function CodeCompletion({ question, onAnswered }) {
  const { codeTemplate = '', blanks = [] } = question;
  const [values, setValues] = useState(() =>
    Object.fromEntries(blanks.map((b) => [b.id, '']))
  );
  const [committed, setCommitted] = useState(false);

  // Split the template into text + blank tokens, preserving order.
  const segments = useMemo(() => {
    const ids = blanks.map((b) => b.id);
    if (ids.length === 0) return [{ type: 'text', value: codeTemplate }];
    const pattern = new RegExp(`(${ids.map((id) => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'g');
    return codeTemplate.split(pattern).map((part) =>
      ids.includes(part) ? { type: 'blank', id: part } : { type: 'text', value: part }
    );
  }, [codeTemplate, blanks]);

  const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');

  const blankCorrect = (b) => norm(values[b.id]) === norm(b.answer);

  const commit = () => {
    if (committed) return;
    setCommitted(true);
    const allCorrect = blanks.every(blankCorrect);
    onAnswered(allCorrect);
  };

  const allCorrect = committed && blanks.every(blankCorrect);

  return (
    <div>
      <div
        className="overflow-x-auto rounded-xl border p-4 font-mono text-sm leading-7"
        style={{ background: 'var(--code-bg)', borderColor: 'var(--glass-border)' }}
      >
        <pre className="whitespace-pre-wrap">
          {segments.map((seg, i) => {
            if (seg.type === 'text') {
              return (
                <span key={i} className="text-body-secondary">
                  {seg.value}
                </span>
              );
            }
            const b = blanks.find((x) => x.id === seg.id);
            const ok = committed && blankCorrect(b);
            const bad = committed && !blankCorrect(b);
            return (
              <input
                key={i}
                value={values[seg.id]}
                disabled={committed}
                onChange={(e) =>
                  setValues((v) => ({ ...v, [seg.id]: e.target.value }))
                }
                aria-label={`Blank ${seg.id}${b?.hint ? `: ${b.hint}` : ''}`}
                placeholder="…"
                className="mx-1 inline-block min-w-[7ch] rounded border bg-transparent px-2 py-0.5 font-mono text-sm outline-none"
                style={{
                  color: 'var(--accent)',
                  borderColor: ok
                    ? 'var(--success)'
                    : bad
                      ? 'var(--error)'
                      : 'var(--border-strong)',
                  width: `${Math.max(7, (values[seg.id]?.length || 0) + 2)}ch`,
                }}
              />
            );
          })}
        </pre>
      </div>

      {!committed && (
        <div className="mt-3 space-y-1">
          {blanks.map((b) => (
            <p key={b.id} className="text-xs text-body-muted">
              <span className="font-mono" style={{ color: 'var(--accent)' }}>
                {b.id}
              </span>{' '}
              — {b.hint}
            </p>
          ))}
        </div>
      )}

      {!committed && (
        <button
          type="button"
          onClick={commit}
          disabled={blanks.some((b) => !values[b.id])}
          className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          style={{ background: 'var(--gradient-hero)' }}
        >
          <Check size={16} /> Check answer
        </button>
      )}

      {committed && (
        <Explanation correct={allCorrect} explanation={question.explanation}>
          <p
            className="text-sm font-semibold"
            style={{ color: allCorrect ? 'var(--success)' : 'var(--error)' }}
          >
            {allCorrect ? 'All blanks correct!' : 'Some blanks were off. Expected:'}
          </p>
          {!allCorrect && (
            <ul className="mt-2 space-y-1">
              {blanks.map((b) => (
                <li key={b.id} className="font-mono text-xs text-body-secondary">
                  <span style={{ color: 'var(--accent)' }}>{b.id}</span> ={' '}
                  <span style={{ color: 'var(--success)' }}>{b.answer}</span>
                </li>
              ))}
            </ul>
          )}
        </Explanation>
      )}
    </div>
  );
}
