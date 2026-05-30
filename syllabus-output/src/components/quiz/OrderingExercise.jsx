import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { shuffle } from '../../lib/utils.js';
import Explanation from './Explanation.jsx';

/**
 * Ordering exercise. `items: [{ id, text, correctPosition }]`. The learner
 * reorders with up/down buttons (keyboard-accessible — a drag-free alternative
 * per the accessibility skill), then checks. correctPosition is 1-based.
 */
export default function OrderingExercise({ question, onAnswered }) {
  const initial = useMemo(() => {
    const shuffled = shuffle(question.items);
    // Guard against the (unlikely) shuffle that lands already-correct.
    const isSorted = shuffled.every((it, i) => it.correctPosition === i + 1);
    return isSorted ? [...shuffled].reverse() : shuffled;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  const [order, setOrder] = useState(initial);
  const [committed, setCommitted] = useState(false);

  const move = (index, dir) => {
    if (committed) return;
    const target = index + dir;
    if (target < 0 || target >= order.length) return;
    setOrder((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const isCorrect = order.every((it, i) => it.correctPosition === i + 1);

  const commit = () => {
    if (committed) return;
    setCommitted(true);
    onAnswered(isCorrect);
  };

  return (
    <div>
      <ol className="space-y-2.5">
        {order.map((item, i) => {
          const correctHere = committed && item.correctPosition === i + 1;
          const wrongHere = committed && item.correctPosition !== i + 1;
          return (
            <li
              key={item.id}
              className="glass flex items-center gap-3 rounded-xl border p-3.5"
              style={{
                borderColor: correctHere
                  ? 'var(--success)'
                  : wrongHere
                    ? 'var(--error)'
                    : 'var(--border)',
              }}
            >
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                style={{ background: 'var(--gradient-hero)' }}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="flex-1 text-[0.95rem] text-body">{item.text}</span>
              {!committed && (
                <span className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label={`Move "${item.text}" up`}
                    className="rounded p-1 text-body-muted hover:text-body disabled:opacity-30"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === order.length - 1}
                    aria-label={`Move "${item.text}" down`}
                    className="rounded p-1 text-body-muted hover:text-body disabled:opacity-30"
                  >
                    <ChevronDown size={16} />
                  </button>
                </span>
              )}
              {committed && correctHere && (
                <Check size={18} style={{ color: 'var(--success)' }} aria-label="Correct position" />
              )}
            </li>
          );
        })}
      </ol>

      {!committed && (
        <button
          type="button"
          onClick={commit}
          className="mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white"
          style={{ background: 'var(--gradient-hero)' }}
        >
          <Check size={16} /> Check order
        </button>
      )}

      {committed && (
        <Explanation correct={isCorrect} explanation={question.explanation}>
          <p
            className="text-sm font-semibold"
            style={{ color: isCorrect ? 'var(--success)' : 'var(--error)' }}
          >
            {isCorrect ? 'Perfect order!' : 'Not the right order — the correct sequence is:'}
          </p>
          {!isCorrect && (
            <ol className="mt-2 list-decimal space-y-1 pl-5">
              {[...question.items]
                .sort((a, b) => a.correctPosition - b.correctPosition)
                .map((it) => (
                  <li key={it.id} className="text-sm text-body-secondary">
                    {it.text}
                  </li>
                ))}
            </ol>
          )}
        </Explanation>
      )}
    </div>
  );
}
