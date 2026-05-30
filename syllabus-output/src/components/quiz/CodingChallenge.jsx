import { useState } from 'react';
import { Eye, Lightbulb } from 'lucide-react';
import CodeBlock from '../lesson/CodeBlock.jsx';
import Explanation from './Explanation.jsx';

/**
 * Coding challenge — self-assessed. The learner writes a solution in a mono
 * editor, can reveal progressive hints, then the reference solution, and
 * finally self-rates whether they solved it (counts toward the score).
 */
export default function CodingChallenge({ question, onAnswered }) {
  const { starterCode = '', solutionCode = '', hints = [] } = question;
  const [code, setCode] = useState(starterCode);
  const [hintsShown, setHintsShown] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [committed, setCommitted] = useState(false);
  const [result, setResult] = useState(null);

  const selfRate = (solved) => {
    if (committed) return;
    setCommitted(true);
    setResult(solved);
    setShowSolution(true);
    onAnswered(solved);
  };

  return (
    <div>
      <label htmlFor={`editor-${question.id}`} className="sr-only">
        Your solution
      </label>
      <div
        className="overflow-hidden rounded-xl border"
        style={{ borderColor: 'var(--glass-border)' }}
      >
        <div
          className="flex items-center gap-2 border-b px-4 py-2"
          style={{ background: 'var(--glass-bg)', borderColor: 'var(--glass-border)' }}
        >
          <span className="h-3 w-3 rounded-full bg-red-400/70" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-yellow-400/70" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-green-400/70" aria-hidden="true" />
          <span className="ml-2 font-mono text-xs text-body-muted">solution.py</span>
        </div>
        <textarea
          id={`editor-${question.id}`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          rows={Math.max(6, code.split('\n').length + 1)}
          className="w-full resize-y bg-transparent p-4 font-mono text-sm leading-7 text-body outline-none"
          style={{ background: 'var(--code-bg)' }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {hints.length > 0 && hintsShown < hints.length && (
          <button
            type="button"
            onClick={() => setHintsShown((n) => n + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs text-body-secondary hover:text-body"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <Lightbulb size={14} style={{ color: 'var(--warning)' }} />
            {hintsShown === 0 ? 'Show a hint' : `Show hint ${hintsShown + 1} of ${hints.length}`}
          </button>
        )}
        {!showSolution && (
          <button
            type="button"
            onClick={() => setShowSolution(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs text-body-secondary hover:text-body"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <Eye size={14} /> Reveal solution
          </button>
        )}
      </div>

      {hintsShown > 0 && (
        <ul className="mt-3 space-y-1.5">
          {hints.slice(0, hintsShown).map((h, i) => (
            <li key={i} className="flex gap-2 text-sm text-body-secondary">
              <Lightbulb size={15} className="mt-0.5 shrink-0" style={{ color: 'var(--warning)' }} />
              {h}
            </li>
          ))}
        </ul>
      )}

      {showSolution && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-body-muted">
            Reference solution
          </p>
          <CodeBlock code={solutionCode} language="python" filename="solution.py" />
        </div>
      )}

      {!committed && (
        <div className="mt-4">
          <p className="mb-2 text-sm text-body-secondary">
            Compare your approach to the reference. How did you do?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => selfRate(true)}
              className="rounded-xl px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'var(--gradient-hero)' }}
            >
              I solved it
            </button>
            <button
              type="button"
              onClick={() => selfRate(false)}
              className="rounded-xl border px-4 py-2 text-sm font-medium text-body-secondary hover:text-body"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              Not yet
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
            {result ? 'Nice work!' : 'Keep practicing — study the reference above.'}
          </p>
        </Explanation>
      )}
    </div>
  );
}
