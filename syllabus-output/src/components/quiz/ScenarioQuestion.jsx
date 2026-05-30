import { useState } from 'react';
import { AlertTriangle, CheckSquare, Eye } from 'lucide-react';
import RichText from '../ui/RichText.jsx';
import Explanation from './Explanation.jsx';

/**
 * Scenario / interview question — self-assessed. The learner drafts an answer,
 * reveals a rubric + sample answer + common pitfalls, then self-rates against
 * the rubric (counts toward the score).
 */
export default function ScenarioQuestion({ question, onAnswered }) {
  const { rubric = [], sampleAnswer, pitfalls = [] } = question;
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [result, setResult] = useState(null);

  const selfRate = (good) => {
    if (committed) return;
    setCommitted(true);
    setResult(good);
    onAnswered(good);
  };

  return (
    <div>
      <label htmlFor={`scenario-${question.id}`} className="sr-only">
        Your answer
      </label>
      <textarea
        id={`scenario-${question.id}`}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={5}
        placeholder="Draft your answer here, then reveal the model answer to compare…"
        className="glass w-full resize-y rounded-xl border p-4 text-sm leading-relaxed text-body outline-none placeholder:text-body-muted"
        style={{ borderColor: 'var(--border)' }}
        disabled={committed}
      />

      {!revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs text-body-secondary hover:text-body"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <Eye size={14} /> Reveal model answer & rubric
        </button>
      )}

      {revealed && (
        <div className="mt-4 space-y-4">
          {rubric.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-body-muted">
                <CheckSquare size={14} style={{ color: 'var(--accent)' }} /> What a strong answer covers
              </p>
              <ul className="space-y-1.5">
                {rubric.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-body-secondary">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: 'var(--accent)' }}
                      aria-hidden="true"
                    />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {sampleAnswer && (
            <div
              className="rounded-xl border p-4"
              style={{ background: 'var(--surface-raised)', borderColor: 'var(--border)' }}
            >
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-body-muted">
                Sample answer
              </p>
              <RichText
                text={sampleAnswer}
                className="text-sm leading-relaxed text-body-secondary"
              />
            </div>
          )}

          {pitfalls.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-body-muted">
                <AlertTriangle size={14} style={{ color: 'var(--warning)' }} /> Common pitfalls
              </p>
              <ul className="space-y-1.5">
                {pitfalls.map((p, i) => (
                  <li key={i} className="flex gap-2 text-sm text-body-secondary">
                    <AlertTriangle
                      size={14}
                      className="mt-0.5 shrink-0"
                      style={{ color: 'var(--warning)' }}
                    />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {revealed && !committed && (
        <div className="mt-4">
          <p className="mb-2 text-sm text-body-secondary">
            How well did your answer match the rubric?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => selfRate(true)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'var(--gradient-hero)' }}
            >
              Covered the key points
            </button>
            <button
              type="button"
              onClick={() => selfRate(false)}
              className="rounded-xl border px-4 py-2 text-sm font-medium text-body-secondary hover:text-body"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              Missed some
            </button>
          </div>
        </div>
      )}

      {committed && (
        <Explanation correct={result} explanation={question.explanation}>
          <p
            className="text-sm font-semibold"
            style={{ color: result ? 'var(--success)' : 'var(--warning)' }}
          >
            {result ? 'Well reasoned!' : 'Revisit the rubric points you missed.'}
          </p>
        </Explanation>
      )}
    </div>
  );
}
